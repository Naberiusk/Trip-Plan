import type {
  AccommodationInfo,
  DayPlan,
  FilterCategory,
  NormalizedTripData,
  PlaceItem,
  RawLocationsData,
  RawPlaceCategory,
  RawPlanData,
  RouteStop,
  SelectedDayView,
  SouvenirItem,
} from '../types/trip';

export const DAY_COLORS: Record<number, string> = {
  1: '#9B1D30', // Winter Burgundy - Bund & Christmas Market
  2: '#B45309', // Warm Amber Gold - Xuhui French Concession
  3: '#0F766E', // Deep Jade Teal - Longhua, West Bund & North Bund
  4: '#1D4ED8', // Royal Midnight Blue - Museum & West Nanjing
  5: '#6D28D9', // Plum Indigo - 1933, O.P.S. & Xintiandi
  6: '#BE185D', // Festive Rose - Shanghai Disneyland
  7: '#047857', // Pine Emerald - Yuyuan & Souvenirs
};

export interface CategoryMeta {
  id: FilterCategory;
  label: string;
  shortLabel: string;
  color: string;
  bgTint: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: 'landmark',
    label: 'แลนด์มาร์ค / ที่เที่ยว',
    shortLabel: 'ที่เที่ยว',
    color: '#9B1D30',
    bgTint: '#FDF2F4',
  },
  {
    id: 'food_cafe',
    label: 'อาหารและคาเฟ่',
    shortLabel: 'อาหาร/คาเฟ่',
    color: '#B45309',
    bgTint: '#FEF7EC',
  },
  {
    id: 'shopping',
    label: 'ช้อปปิ้ง / ของฝาก',
    shortLabel: 'ช้อปปิ้ง',
    color: '#6D28D9',
    bgTint: '#F5F3FF',
  },
  {
    id: 'hotel_transport',
    label: 'โรงแรม / สนามบิน',
    shortLabel: 'ที่พัก/บิน',
    color: '#0F1D36',
    bgTint: '#EFF3F8',
  },
  {
    id: 'drinks',
    label: 'เครื่องดื่มแวะได้ตลอดทริป',
    shortLabel: 'เครื่องดื่ม',
    color: '#0F766E',
    bgTint: '#EFFCF9',
  },
];

export const ALL_FILTER_CATEGORIES: FilterCategory[] = CATEGORY_META.map((c) => c.id);

// Representative Shanghai branch coordinates for the 3 anytime drinks so they appear
// as clickable map markers when the Drinks filter is enabled.
const ANYTIME_DRINK_COORDS: Record<
  string,
  { id: string; lat: number; lng: number; address: string; branchHint: string }
> = {
  'Ah Ma Shou Zuo': {
    id: 'drink_ah_ma_shou_zuo',
    lat: 31.2206,
    lng: 121.4743,
    address: 'Xintiandi / West Nanjing Rd. (มีหลายสาขาในเซี่ยงไฮ้)',
    branchHint: 'หมุดอ้างอิงสาขา Xintiandi · กด Amap เพื่อหาสาขาใกล้ตัวที่สุด',
  },
  'Hey Tea': {
    id: 'drink_hey_tea',
    lat: 31.2356,
    lng: 121.4765,
    address: 'East Nanjing Rd. / People’s Square (มีหลายสาขาในเซี่ยงไฮ้)',
    branchHint: 'หมุดอ้างอิงสาขา East Nanjing Rd. · กด Amap เพื่อหาสาขาใกล้ตัวที่สุด',
  },
  'Manner Coffee': {
    id: 'drink_manner_coffee',
    lat: 31.2134,
    lng: 121.4426,
    address: 'Anfu Rd. / Wukang & West Bund (มีหลายสาขาในเซี่ยงไฮ้)',
    branchHint: 'หมุดอ้างอิงสาขา Anfu Rd. · กด Amap เพื่อหาสาขาใกล้ตัวที่สุด',
  },
};

// Deterministic lookup mapping place labels in plan.json schedule slots to place IDs.
const SCHEDULE_PLACE_NAME_MAP: Record<string, string> = {
  'Pudong International Airport (PVG)': 'pvg_airport',
  'Weiting Hotel (Quxi Rd.)': 'weiting_hotel',
  'Weiting Hotel': 'weiting_hotel',
  'Captain George': 'captain_george',
  'Manner Coffee': 'drink_manner_coffee',
  'Hey Tea': 'drink_hey_tea',
  'Ah Ma Shou Zuo': 'drink_ah_ma_shou_zuo',
  'East Nanjing Road': 'east_nanjing_rd',
  'Holiland': 'holiland',
  'Holiland (好利来)': 'holiland',
  'The Bund': 'the_bund',
  'Christkindlmarkt on the Bund': 'christkindlmarkt',
  'Wukang Road': 'wukang_rd',
  'Anfu Road': 'anfu_rd',
  'Taiyuan Road': 'taiyuan_rd',
  'Ding Te Le Zhou': 'ding_te_le_zhou',
  'Longhua Temple': 'longhua_temple',
  'Xiao Taoyuan': 'xiao_taoyuan',
  'LONG MUSEUM (West Bund)': 'long_museum',
  'Qiantan Sifang City': 'qiantan_sifang_city',
  'Gate M': 'gate_m',
  'North Bund Greenland': 'north_bund_greenland',
  'Rock Bund': 'rock_bund',
  'The Bund City Hall Plaza': 'bund_city_hall',
  'Dong Tai Xiang': 'dong_tai_xiang',
  'Shanghai Natural History Museum': 'natural_history_museum',
  'West Nanjing Road': 'west_nanjing_rd',
  'Zhang Yuan': 'zhang_yuan',
  "Arc'teryx Global Flagship": 'arcteryx_museum',
  'New Sukiyaki': 'new_sukiyaki',
  'Nudake (Huaihai Rd.)': 'nudake_huaihai',
  '1933 Old Millfun': '1933_old_millfun',
  "Jing'an Joy City": 'jingan_joy_city',
  'O.P.S. Coffee': 'ops_coffee',
  'Pushing Coffee': 'pushing_coffee',
  'Xintiandi': 'xintiandi',
  'Global Harbor': 'global_harbor',
  'More Yogurt': 'more_yogurt',
  'Shanghai Disneyland': 'shanghai_disneyland',
  'Yuyuan Old Street': 'yuyuan_garden',
  'Yuyuan Garden': 'yuyuan_garden',
  'Bao Pastry (鲍师傅)': 'bao_pastry',
  'New World B2 Floor': 'new_world_b2',
  'Hot Max': 'hot_max',
  'Busy for You': 'busy_for_you',
};

export function mapRawCategoryToFilter(rawCategory: RawPlaceCategory): FilterCategory {
  switch (rawCategory) {
    case 'landmark':
      return 'landmark';
    case 'food':
    case 'cafe':
      return 'food_cafe';
    case 'shopping':
      return 'shopping';
    case 'hotel':
    case 'transport':
      return 'hotel_transport';
    case 'drinks':
      return 'drinks';
  }
}

export function formatThaiShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dayNum = Number(parts[2]);
  const monthIdx = Number(parts[1]) - 1;
  const thaiMonths = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
  ];
  const monthLabel = thaiMonths[monthIdx] ?? parts[1];
  return `${dayNum} ${monthLabel}`;
}

export function formatGroupSizeLabel(groupSize: number | string): string {
  return `${groupSize} คน`;
}

/**
 * Separates markers that share identical (or nearly identical) lat/lng coordinates
 * using a small deterministic spiral offset (~28m) so every pin remains clickable.
 */
export function deconflictCoordinates(places: PlaceItem[]): PlaceItem[] {
  const groups = new Map<string, PlaceItem[]>();
  for (const place of places) {
    const key = `${place.lat.toFixed(4)},${place.lng.toFixed(4)}`;
    const bucket = groups.get(key) ?? [];
    bucket.push(place);
    groups.set(key, bucket);
  }

  return places.map((place) => {
    const key = `${place.lat.toFixed(4)},${place.lng.toFixed(4)}`;
    const bucket = groups.get(key);
    if (!bucket || bucket.length <= 1) {
      return { ...place, displayLat: place.lat, displayLng: place.lng };
    }
    const idx = bucket.findIndex((p) => p.id === place.id);
    if (idx <= 0) {
      return { ...place, displayLat: place.lat, displayLng: place.lng };
    }
    const angle = ((idx - 1) * (2 * Math.PI)) / Math.max(bucket.length - 1, 1) + Math.PI / 4;
    const radius = 0.00032; // ~30 meters visual separation
    return {
      ...place,
      displayLat: Number((place.lat + Math.sin(angle) * radius).toFixed(6)),
      displayLng: Number((place.lng + Math.cos(angle) * radius).toFixed(6)),
    };
  });
}

export function getDefaultSouvenirs(): SouvenirItem[] {
  return [
    {
      id: 'souvenir_holiland',
      name: 'Holiland Cheesecake (好利来)',
      chineseName: '好利来半熟芝士',
      description: 'ชีสเค้กฮาล์ฟเบกและขนมของฝากยอดฮิต ซื้อทานเล่นวันแรกหรือเหมาวันสุดท้าย',
      dayHint: 'Day 1 & Day 7 · East Nanjing Rd.',
      placeId: 'holiland',
    },
    {
      id: 'souvenir_bao_pastry',
      name: 'Bao Pastry ขนมปังไก่หยองสาหร่าย (鲍师傅)',
      chineseName: '鲍师傅海苔肉松小贝',
      description: 'ขนมปังไก่หยองสาหร่ายกรอบนอกนุ่มใน หิ้วกลับไทย',
      dayHint: 'Day 7 · People’s Square',
      placeId: 'bao_pastry',
    },
    {
      id: 'souvenir_juisy_juisy',
      name: 'Juisy Juisy แฮนด์ครีม + พวงกุญแจ DIY',
      chineseName: 'Juisy Juisy 护手霜',
      description: 'แฮนด์ครีมของฝากสุดน่ารัก แวะได้ทั้งสาขา Gate M (ตึก 8 ชั้น 2) และ TX Huaihai',
      dayHint: 'Day 3 (Gate M) / Day 5 (TX Huaihai)',
      placeId: 'juisy_juisy',
    },
    {
      id: 'souvenir_to_summer',
      name: 'To Summer น้ำหอม & เครื่องหอม (观夏)',
      chineseName: '观夏香水',
      description: 'แบรนด์น้ำหอมและเครื่องหอมหรูของจีนในบ้านวิลล่าเก่า ใกล้ Wukang Rd.',
      dayHint: 'Day 2 · Hunan Rd. (Xuhui)',
      placeId: 'to_summer',
    },
    {
      id: 'souvenir_skincare',
      name: 'สกินแคร์ Winona / La Roche-Posay B5',
      chineseName: '薇诺娜 / 理肤泉B5',
      description: 'ซื้อได้ที่ร้าน WOW COLOUR (Mosaic Mall ชั้น 3 ถนน East Nanjing)',
      dayHint: 'Day 4 · WOW COLOUR',
      placeId: 'wow_colour',
    },
    {
      id: 'souvenir_arcteryx',
      name: "Arc'teryx เสื้อกันหนาว / ไอเทมเอาต์ดอร์",
      chineseName: '始祖鸟博物馆',
      description: 'แฟล็กชิปสโตร์ 4 ชั้นใหญ่ที่สุดในโลก ย่าน West Nanjing Rd.',
      dayHint: 'Day 4 · West Nanjing Rd.',
      placeId: 'arcteryx_museum',
    },
    {
      id: 'souvenir_jujube_cheese',
      name: 'พุทราสอดไส้ชีส & ขนมราคาประหยัด',
      chineseName: '奶枣 / 零食',
      description: 'เหมาของฝากที่ New World B2 Floor, HotMaxx (好特卖) และ Busy for You (零食很忙)',
      dayHint: 'Day 7 · New World City B2',
      placeId: 'hot_max',
    },
    {
      id: 'souvenir_disney',
      name: 'ของที่ระลึก Shanghai Disneyland',
      chineseName: '上海迪士尼纪念品',
      description: 'ตุ๊กตา Duffy & Friends, Zootopia และของที่ระลึกเอ็กซ์คลูซีฟเซี่ยงไฮ้',
      dayHint: 'Day 6 · Shanghai Disneyland',
      placeId: 'shanghai_disneyland',
    },
  ];
}

export function buildTripData(
  plan: RawPlanData,
  locations: RawLocationsData
): NormalizedTripData {
  const rawPlaces: PlaceItem[] = locations.places.map((p) => ({
    id: p.id,
    name: p.name,
    chineseName: p.chinese_name,
    rawCategory: p.category,
    filterCategory: mapRawCategoryToFilter(p.category),
    days: p.days,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    displayLat: p.lat,
    displayLng: p.lng,
    notes: p.notes,
    amapUrl: p.amap_url,
  }));

  const anytimeDrinks: PlaceItem[] = locations.anytime_drinks.map((drink) => {
    const fallback = ANYTIME_DRINK_COORDS[drink.name] ?? {
      id: `drink_${drink.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      lat: 31.229,
      lng: 121.473,
      address: 'Multiple branches in Shanghai',
      branchHint: 'มีหลายสาขาทั่วเซี่ยงไฮ้',
    };
    return {
      id: fallback.id,
      name: drink.name,
      chineseName: drink.chinese_name,
      rawCategory: 'drinks',
      filterCategory: 'drinks',
      days: [1, 2, 3, 4, 5, 6, 7],
      address: fallback.address,
      lat: fallback.lat,
      lng: fallback.lng,
      displayLat: fallback.lat,
      displayLng: fallback.lng,
      notes: drink.note,
      amapUrl: drink.amap_url,
      isAnytimeDrink: true,
      branchHint: fallback.branchHint,
    };
  });

  const combinedDeconflicted = deconflictCoordinates([...rawPlaces, ...anytimeDrinks]);
  const placesById: Record<string, PlaceItem> = {};
  for (const item of combinedDeconflicted) {
    placesById[item.id] = item;
  }

  const normalizedDrinks = combinedDeconflicted.filter((p) => p.isAnytimeDrink);

  const days: DayPlan[] = plan.itinerary.map((rawDay) => {
    const routeStops: RouteStop[] = [];
    const seenRouteKey = new Set<string>();
    let seq = 1;

    for (const slot of rawDay.schedule) {
      for (const rawPlaceName of slot.places) {
        const mappedId = SCHEDULE_PLACE_NAME_MAP[rawPlaceName];
        if (!mappedId) continue;
        const place = placesById[mappedId];
        if (!place) continue;

        // Avoid placing anytime drink generic markers inside the day's numbered transit polyline
        if (place.isAnytimeDrink) continue;

        // On Day 2, PVG is only for the 2 arriving friends (16:00) while the main group walks Xuhui.
        // We still show PVG as a Day 2 marker, but keep it out of the Xuhui walking polyline sequence.
        if (rawDay.day === 2 && place.id === 'pvg_airport') continue;

        // Prevent duplicate consecutive stops (e.g. Yuyuan Old Street + Yuyuan Garden mapping to yuyuan_garden)
        const prevStop = routeStops[routeStops.length - 1];
        if (prevStop && prevStop.place.id === place.id) continue;

        // Allow Weiting Hotel to appear at start/middle/end on Day 7 (check-out + pick up luggage),
        // otherwise avoid repeating the same place within the same day's numbered route
        const routeKey = `${place.id}-${slot.time_slot}`;
        if (seenRouteKey.has(routeKey)) continue;
        seenRouteKey.add(routeKey);

        routeStops.push({
          sequence: seq++,
          day: rawDay.day,
          timeSlot: slot.time_slot,
          activities: slot.activities,
          place,
          isTransitPoint: place.id === 'pvg_airport' || place.id === 'weiting_hotel',
        });
      }
    }

    const routePlaceIds = new Set(routeStops.map((s) => s.place.id));
    const extraPlaces = combinedDeconflicted.filter(
      (p) => !p.isAnytimeDrink && p.days.includes(rawDay.day) && !routePlaceIds.has(p.id)
    );

    const allDayPlaceIds = Array.from(
      new Set([
        ...routeStops.map((s) => s.place.id),
        ...extraPlaces.map((p) => p.id),
      ])
    );

    return {
      day: rawDay.day,
      date: rawDay.date,
      shortDate: formatThaiShortDate(rawDay.date),
      dayOfWeek: rawDay.day_of_week,
      groupSizeRaw: rawDay.group_size,
      groupSizeLabel: formatGroupSizeLabel(rawDay.group_size),
      theme: rawDay.theme,
      color: DAY_COLORS[rawDay.day] ?? '#0F1D36',
      schedule: rawDay.schedule,
      routeStops,
      extraPlaces,
      allDayPlaceIds,
      foodAndCafes: rawDay.food_and_cafes,
      shopping: rawDay.shopping,
      transportAndTips: rawDay.transport_and_tips,
    };
  });

  const accommodation: AccommodationInfo = {
    placeId: locations.accommodation.place_id,
    name: locations.accommodation.name,
    chineseName: locations.accommodation.chinese_name,
    location: locations.accommodation.location,
    chineseAddress: locations.accommodation.chinese_address,
    lat: locations.accommodation.lat,
    lng: locations.accommodation.lng,
    amapUrl: locations.accommodation.amap_url,
    checkIn: plan.trip_overview.accommodation.check_in,
    checkOut: plan.trip_overview.accommodation.check_out,
  };

  const groupSizeProgression = [
    { period: '16 ธ.ค. (Day 1)', label: '3 คน (กลุ่มแรกบินถึง 10:20 น.)' },
    { period: '17 ธ.ค. (Day 2)', label: '3 → 5 คน (เพื่อน 2 คนสมทบ 16:00 น.)' },
    { period: '18–22 ธ.ค. (Day 3–7)', label: '6 คน (ครบทีม · น้องจาก Zhoushan สมทบ)' },
  ];

  return {
    title: plan.trip_overview.title,
    datesLabel: '16–22 ธ.ค. 2026',
    totalDays: plan.trip_overview.total_days,
    groupSizeProgression,
    accommodation,
    flights: {
      inboundGroup1: plan.trip_overview.flights.inbound_group_1,
      inboundGroup2: plan.trip_overview.flights.inbound_group_2,
      outboundAll: plan.trip_overview.flights.outbound_all,
    },
    generalTips: plan.trip_overview.general_tips,
    anytimeDrinks: normalizedDrinks,
    places: combinedDeconflicted,
    placesById,
    days,
    souvenirs: getDefaultSouvenirs(),
  };
}

export interface VisibleMapData {
  places: PlaceItem[];
  routePolylines: Array<{
    day: number;
    color: string;
    points: [number, number][];
    dashed?: boolean;
  }>;
  sequenceByPlaceId: Record<string, number>;
  dayColorByPlaceId: Record<string, string>;
}

/**
 * Computes which markers, sequence numbers, and route polylines should be rendered
 * on the Leaflet map given the active day selection and category filters.
 */
export function getVisibleMapData(
  tripData: NormalizedTripData,
  selectedDay: SelectedDayView,
  activeCategories: Set<FilterCategory>
): VisibleMapData {
  const sequenceByPlaceId: Record<string, number> = {};
  const dayColorByPlaceId: Record<string, string> = {};
  const routePolylines: VisibleMapData['routePolylines'] = [];

  if (selectedDay === 'overview') {
    const visiblePlaces = tripData.places.filter((place) =>
      activeCategories.has(place.filterCategory)
    );

    for (const dayPlan of tripData.days) {
      const points: [number, number][] = dayPlan.routeStops
        .filter((stop) => activeCategories.has(stop.place.filterCategory))
        .map((stop) => [stop.place.displayLat, stop.place.displayLng]);

      if (points.length >= 2) {
        routePolylines.push({
          day: dayPlan.day,
          color: dayPlan.color,
          points,
        });
      }

      for (const stop of dayPlan.routeStops) {
        if (!dayColorByPlaceId[stop.place.id]) {
          dayColorByPlaceId[stop.place.id] = dayPlan.color;
        }
      }
      for (const extra of dayPlan.extraPlaces) {
        if (!dayColorByPlaceId[extra.id]) {
          dayColorByPlaceId[extra.id] = dayPlan.color;
        }
      }
    }

    return {
      places: visiblePlaces,
      routePolylines,
      sequenceByPlaceId,
      dayColorByPlaceId,
    };
  }

  const dayPlan = tripData.days.find((d) => d.day === selectedDay);
  if (!dayPlan) {
    return { places: [], routePolylines: [], sequenceByPlaceId, dayColorByPlaceId };
  }

  const visiblePlacesMap = new Map<string, PlaceItem>();

  // Add ordered route stops first
  const activeRoutePoints: [number, number][] = [];
  for (const stop of dayPlan.routeStops) {
    if (activeCategories.has(stop.place.filterCategory)) {
      visiblePlacesMap.set(stop.place.id, stop.place);
      if (sequenceByPlaceId[stop.place.id] === undefined) {
        sequenceByPlaceId[stop.place.id] = stop.sequence;
      }
      dayColorByPlaceId[stop.place.id] = dayPlan.color;
      activeRoutePoints.push([stop.place.displayLat, stop.place.displayLng]);
    }
  }

  if (activeRoutePoints.length >= 2) {
    routePolylines.push({
      day: dayPlan.day,
      color: dayPlan.color,
      points: activeRoutePoints,
    });
  }

  // On Day 6 (Disneyland), connect hotel to park with a dashed transit line
  if (dayPlan.day === 6) {
    const hotel = tripData.placesById['weiting_hotel'];
    const disney = tripData.placesById['shanghai_disneyland'];
    if (
      hotel &&
      disney &&
      activeCategories.has(hotel.filterCategory) &&
      activeCategories.has(disney.filterCategory)
    ) {
      routePolylines.push({
        day: 6,
        color: dayPlan.color,
        points: [
          [hotel.displayLat, hotel.displayLng],
          [disney.displayLat, disney.displayLng],
        ],
        dashed: true,
      });
    }
  }

  // Add extra places tagged for this day (cafes, food, shopping, hotel)
  for (const extra of dayPlan.extraPlaces) {
    if (activeCategories.has(extra.filterCategory)) {
      visiblePlacesMap.set(extra.id, extra);
      dayColorByPlaceId[extra.id] = dayPlan.color;
    }
  }

  // Add anytime drinks if Drinks filter is enabled
  if (activeCategories.has('drinks')) {
    for (const drink of tripData.anytimeDrinks) {
      visiblePlacesMap.set(drink.id, drink);
      dayColorByPlaceId[drink.id] = '#0F766E';
    }
  }

  return {
    places: Array.from(visiblePlacesMap.values()),
    routePolylines,
    sequenceByPlaceId,
    dayColorByPlaceId,
  };
}

export interface NavigationUrls {
  amap: string;
  appleMaps: string;
  googleMaps: string;
}

export function buildNavigationUrls(place: {
  name: string;
  chineseName: string;
  lat: number;
  lng: number;
  amapUrl?: string;
}): NavigationUrls {
  const encodedChinese = encodeURIComponent(place.chineseName || place.name);
  const amap =
    place.amapUrl && place.amapUrl.startsWith('http')
      ? place.amapUrl
      : `https://uri.amap.com/search?keyword=${encodedChinese}&city=310000`;

  const appleMaps = `https://maps.apple.com/?q=${encodedChinese}&ll=${place.lat},${place.lng}`;
  const googleMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${place.chineseName} ${place.name}`
  )}`;

  return { amap, appleMaps, googleMaps };
}

export function formatCopyText(
  place: { name: string; chineseName: string; address: string },
  mode: 'chinese' | 'bilingual' | 'address'
): string {
  switch (mode) {
    case 'chinese':
      return place.chineseName || place.name;
    case 'bilingual':
      return `${place.chineseName} (${place.name})`;
    case 'address':
      return `${place.chineseName}\n${place.address}`;
  }
}

export function getDayContextForPlace(
  tripData: NormalizedTripData,
  placeId: string,
  selectedDay: SelectedDayView
): {
  dayPlan: DayPlan | null;
  routeStop: RouteStop | null;
  matchingDays: DayPlan[];
} {
  const matchingDays = tripData.days.filter((d) => d.allDayPlaceIds.includes(placeId));

  let activeDayPlan: DayPlan | null = null;
  if (selectedDay !== 'overview') {
    activeDayPlan = tripData.days.find((d) => d.day === selectedDay) ?? null;
  } else if (matchingDays.length > 0) {
    activeDayPlan = matchingDays[0];
  }

  const routeStop =
    activeDayPlan?.routeStops.find((s) => s.place.id === placeId) ??
    matchingDays.flatMap((d) => d.routeStops).find((s) => s.place.id === placeId) ??
    null;

  return {
    dayPlan: activeDayPlan,
    routeStop,
    matchingDays,
  };
}

/**
 * Computes map bounding coordinates for a day or overview.
 * If focusCityCenter is true, excludes PVG airport (~35km away) when downtown stops exist
 * so the user gets a clear street-level view of the day's neighborhood.
 */
export function getFitBoundsPoints(
  places: PlaceItem[],
  options?: { excludeAirportWhenOthersExist?: boolean }
): [number, number][] {
  if (places.length === 0) {
    return [[31.2304, 121.4737]]; // Shanghai People's Square fallback
  }
  const nonDrinks = places.filter((p) => !p.isAnytimeDrink);
  const base = nonDrinks.length > 0 ? nonDrinks : places;

  if (options?.excludeAirportWhenOthersExist) {
    const cityOnly = base.filter((p) => p.id !== 'pvg_airport');
    if (cityOnly.length > 0) {
      return cityOnly.map((p) => [p.displayLat, p.displayLng]);
    }
  }

  return base.map((p) => [p.displayLat, p.displayLng]);
}
