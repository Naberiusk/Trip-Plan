import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { RawLocationsData, RawPlanData } from '../types/trip';
import {
  ALL_FILTER_CATEGORIES,
  buildNavigationUrls,
  buildTripData,
  deconflictCoordinates,
  formatCopyText,
  getDayContextForPlace,
  getFitBoundsPoints,
  getVisibleMapData,
} from './tripLogic';

const planJson: RawPlanData = JSON.parse(
  fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/plan_54b2ab66.json'),
    'utf-8'
  )
);

const locationsJson: RawLocationsData = JSON.parse(
  fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/locations_497980ca.json'),
    'utf-8'
  )
);

test('buildTripData parses all 7 days, accommodation, flights, and anytime drinks', () => {
  const trip = buildTripData(planJson, locationsJson);

  assert.equal(trip.totalDays, 7);
  assert.equal(trip.days.length, 7);
  assert.equal(trip.accommodation.placeId, 'weiting_hotel');
  assert.equal(trip.accommodation.chineseAddress, '上海市黄浦区瞿溪路805号');
  assert.equal(trip.flights.inboundGroup1.flight_number, 'MU-8654 / FM-8654');
  assert.equal(trip.flights.inboundGroup2.flight_number, 'MU-8608');
  assert.equal(trip.flights.outboundAll.flight_number, 'MU-547');
  assert.equal(trip.anytimeDrinks.length, 3);
  assert.ok(trip.souvenirs.length >= 6);
});

test('each day has sequential numbered route stops and distinct route colors', () => {
  const trip = buildTripData(planJson, locationsJson);
  const colors = new Set<string>();

  for (const day of trip.days) {
    assert.ok(day.routeStops.length >= 1, `Day ${day.day} should have at least 1 stop`);
    colors.add(day.color);

    day.routeStops.forEach((stop, idx) => {
      assert.equal(stop.sequence, idx + 1, `Day ${day.day} sequence should be 1-based`);
      assert.ok(Number.isFinite(stop.place.displayLat));
      assert.ok(Number.isFinite(stop.place.displayLng));
    });
  }

  assert.equal(colors.size, 7, 'Each day should have a distinct route color');
  assert.equal(trip.days[0].groupSizeLabel, '3 คน');
  assert.equal(trip.days[1].groupSizeLabel, '3 -> 5 คน');
  assert.equal(trip.days[2].groupSizeLabel, '6 คน');
});

test('deconflictCoordinates offsets exact overlapping coordinates while leaving unique ones unchanged', () => {
  const trip = buildTripData(planJson, locationsJson);
  const gateM = trip.placesById['gate_m'];
  const juisy = trip.placesById['juisy_juisy'];
  assert.ok(gateM && juisy);
  assert.equal(gateM.lat, juisy.lat);
  assert.equal(gateM.lng, juisy.lng);
  assert.notEqual(
    `${gateM.displayLat},${gateM.displayLng}`,
    `${juisy.displayLat},${juisy.displayLng}`,
    'Co-located markers should be separated slightly for clickability'
  );

  // Verify pure function leaves singletons untouched
  const singleton = deconflictCoordinates([trip.placesById['shanghai_disneyland']]);
  assert.equal(singleton[0].displayLat, singleton[0].lat);
  assert.equal(singleton[0].displayLng, singleton[0].lng);
});

test('getVisibleMapData filters categories and toggles anytime drinks accurately', () => {
  const trip = buildTripData(planJson, locationsJson);

  // All categories on Day 3
  const allDay3 = getVisibleMapData(trip, 3, new Set(ALL_FILTER_CATEGORIES));
  assert.ok(allDay3.places.some((p) => p.id === 'longhua_temple'));
  assert.ok(allDay3.places.some((p) => p.isAnytimeDrink));
  assert.equal(allDay3.sequenceByPlaceId['longhua_temple'], 1);
  assert.ok(allDay3.routePolylines.length === 1);

  // Only drinks category
  const drinksOnly = getVisibleMapData(trip, 3, new Set(['drinks']));
  assert.equal(drinksOnly.places.length, 3);
  assert.ok(drinksOnly.places.every((p) => p.filterCategory === 'drinks'));
  assert.equal(drinksOnly.routePolylines.length, 0);

  // Empty category filter returns zero markers
  const empty = getVisibleMapData(trip, 'overview', new Set());
  assert.equal(empty.places.length, 0);
  assert.equal(empty.routePolylines.length, 0);
});

test('buildNavigationUrls and formatCopyText generate China-ready links and copy strings', () => {
  const trip = buildTripData(planJson, locationsJson);
  const hotel = trip.placesById['weiting_hotel'];
  const urls = buildNavigationUrls(hotel);

  assert.ok(urls.amap.includes('uri.amap.com'));
  assert.ok(urls.appleMaps.includes('maps.apple.com'));
  assert.ok(urls.appleMaps.includes(String(hotel.lat)));
  assert.ok(urls.googleMaps.includes('google.com/maps'));

  assert.equal(formatCopyText(hotel, 'chinese'), hotel.chineseName);
  assert.ok(formatCopyText(hotel, 'bilingual').includes(hotel.name));
  assert.ok(formatCopyText(hotel, 'address').includes(hotel.address));
});

test('getDayContextForPlace and getFitBoundsPoints resolve day context and city bounds', () => {
  const trip = buildTripData(planJson, locationsJson);
  const ctx = getDayContextForPlace(trip, 'longhua_temple', 3);
  assert.equal(ctx.dayPlan?.day, 3);
  assert.equal(ctx.routeStop?.sequence, 1);

  const day1Visible = getVisibleMapData(trip, 1, new Set(ALL_FILTER_CATEGORIES));
  const fullBounds = getFitBoundsPoints(day1Visible.places);
  const cityBounds = getFitBoundsPoints(day1Visible.places, {
    excludeAirportWhenOthersExist: true,
  });
  assert.ok(fullBounds.length > cityBounds.length);
});
