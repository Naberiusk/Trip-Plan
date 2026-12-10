export type RawPlaceCategory =
  | 'landmark'
  | 'food'
  | 'cafe'
  | 'shopping'
  | 'hotel'
  | 'transport'
  | 'drinks';

export type FilterCategory =
  | 'landmark'
  | 'food_cafe'
  | 'shopping'
  | 'hotel_transport'
  | 'drinks';

export interface RawAccommodation {
  place_id: string;
  name: string;
  chinese_name?: string;
  location?: string;
  chinese_address?: string;
  lat?: number;
  lng?: number;
  amap_url?: string;
  check_in?: string;
  check_out?: string;
}

export interface RawFlightLeg {
  date: string;
  flight_number: string;
  arrival_airport?: string;
  arrival_time?: string;
  departure_airport?: string;
  departure_time?: string;
}

export interface RawAnytimeDrink {
  name: string;
  chinese_name?: string;
  note: string;
  amap_url?: string;
}

export interface RawScheduleSlot {
  time_slot: string;
  activities: string[];
  places: string[];
}

export interface RawItineraryDay {
  day: number;
  date: string;
  day_of_week: string;
  group_size: number | string;
  theme: string;
  schedule: RawScheduleSlot[];
  food_and_cafes: string[];
  shopping: string[];
  transport_and_tips: string[];
}

export interface RawPlanData {
  locations_file: string;
  trip_overview: {
    title: string;
    dates: string;
    total_days: number;
    group_size_progression: Record<string, number | string>;
    accommodation: {
      place_id: string;
      name: string;
      check_in: string;
      check_out: string;
    };
    flights: {
      inbound_group_1: RawFlightLeg;
      inbound_group_2: RawFlightLeg;
      outbound_all: RawFlightLeg;
    };
    anytime_drinks: RawAnytimeDrink[];
    general_tips: string[];
  };
  itinerary: RawItineraryDay[];
}

export interface RawPlace {
  id: string;
  name: string;
  chinese_name: string;
  category: RawPlaceCategory;
  days: number[];
  address: string;
  lat: number;
  lng: number;
  notes: string;
  amap_url: string;
}

export interface RawLocationsData {
  city: string;
  amap_city_code: string;
  coordinate_system: string;
  accommodation: {
    place_id: string;
    name: string;
    chinese_name: string;
    location: string;
    chinese_address: string;
    lat: number;
    lng: number;
    amap_url: string;
  };
  anytime_drinks: Array<{
    name: string;
    chinese_name: string;
    note: string;
    amap_url: string;
  }>;
  places: RawPlace[];
}

export interface PlaceItem {
  id: string;
  name: string;
  chineseName: string;
  rawCategory: RawPlaceCategory;
  filterCategory: FilterCategory;
  days: number[];
  address: string;
  lat: number;
  lng: number;
  displayLat: number;
  displayLng: number;
  notes: string;
  amapUrl: string;
  isAnytimeDrink?: boolean;
  branchHint?: string;
}

export interface RouteStop {
  sequence: number;
  day: number;
  timeSlot: string;
  activities: string[];
  place: PlaceItem;
  isTransitPoint?: boolean;
}

export interface DayPlan {
  day: number;
  date: string;
  shortDate: string;
  dayOfWeek: string;
  groupSizeRaw: number | string;
  groupSizeLabel: string;
  theme: string;
  color: string;
  schedule: RawScheduleSlot[];
  routeStops: RouteStop[];
  extraPlaces: PlaceItem[];
  allDayPlaceIds: string[];
  foodAndCafes: string[];
  shopping: string[];
  transportAndTips: string[];
}

export interface AccommodationInfo {
  placeId: string;
  name: string;
  chineseName: string;
  location: string;
  chineseAddress: string;
  lat: number;
  lng: number;
  amapUrl: string;
  checkIn: string;
  checkOut: string;
}

export interface SouvenirItem {
  id: string;
  name: string;
  chineseName?: string;
  description: string;
  dayHint: string;
  placeId?: string;
}

export interface NormalizedTripData {
  title: string;
  datesLabel: string;
  totalDays: number;
  groupSizeProgression: Array<{ period: string; label: string }>;
  accommodation: AccommodationInfo;
  flights: {
    inboundGroup1: RawFlightLeg;
    inboundGroup2: RawFlightLeg;
    outboundAll: RawFlightLeg;
  };
  generalTips: string[];
  anytimeDrinks: PlaceItem[];
  places: PlaceItem[];
  placesById: Record<string, PlaceItem>;
  days: DayPlan[];
  souvenirs: SouvenirItem[];
}

export type SelectedDayView = 'overview' | 1 | 2 | 3 | 4 | 5 | 6 | 7;
