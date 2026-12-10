import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Compass,
  Layers,
  Maximize2,
  Minus,
  Plus,
} from 'lucide-react';
import type {
  NormalizedTripData,
  PlaceItem,
  SelectedDayView,
} from '../types/trip';
import {
  DAY_COLORS,
  getFitBoundsPoints,
  type VisibleMapData,
} from '../utils/tripLogic';
import { getMarkerSvgIcon } from './CategoryIcon';

type TileStyleId = 'clean' | 'osm';

const TILE_LAYERS: Record<
  TileStyleId,
  { label: string; url: string; attribution: string; className?: string }
> = {
  clean: {
    label: 'คลีน (อ่านง่าย)',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: 'shanghai-clean-tiles',
  },
  osm: {
    label: 'OSM สีจริง',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
};

interface ShanghaiMapProps {
  tripData: NormalizedTripData;
  visibleData: VisibleMapData;
  selectedDay: SelectedDayView;
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string) => void;
  onSelectDay: (day: SelectedDayView) => void;
  focusTrigger: number;
  isMobile: boolean;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createCustomMarkerIcon(
  place: PlaceItem,
  sequence: number | undefined,
  color: string,
  isSelected: boolean
): L.DivIcon {
  const isHotel = place.id === 'weiting_hotel';
  const isDrink = Boolean(place.isAnytimeDrink);
  const hasSequence = sequence !== undefined;

  const size = isSelected ? 38 : hasSequence || isHotel ? 32 : 28;
  const bg = isHotel
    ? '#0F1D36'
    : isDrink
      ? '#0F766E'
      : hasSequence
        ? color
        : '#FFFFFF';

  const textColor = isHotel || isDrink || hasSequence ? '#FFFFFF' : color;
  const borderColor = isSelected
    ? '#D4AF37'
    : isHotel
      ? '#D4AF37'
      : hasSequence || isDrink
        ? '#FFFFFF'
        : color;

  const borderWidth = isSelected ? 3 : 2;
  const shadow = isSelected
    ? '0 0 0 5px rgba(212, 175, 55, 0.35), 0 8px 18px rgba(15, 29, 54, 0.38)'
    : '0 4px 12px rgba(15, 29, 54, 0.25)';

  const innerContent = hasSequence
    ? `<span aria-hidden="true" style="font-family:'JetBrains Mono',monospace;font-size:${isSelected ? 14 : 12}px;font-weight:700;line-height:1;">${sequence}</span>`
    : `<span aria-hidden="true" style="display:flex;align-items:center;justify-content:center;">${getMarkerSvgIcon(place.rawCategory)}</span>`;

  const hotelCrown = isHotel
    ? `<span aria-hidden="true" style="position:absolute;top:-7px;right:-6px;background:#D4AF37;color:#0F1D36;font-size:9px;font-weight:700;padding:1px 4px;border-radius:999px;line-height:1.1;border:1.5px solid #0F1D36;">พัก</span>`
    : '';

  const srLabel = escapeHtml(
    `${hasSequence ? `#${sequence} ` : ''}${place.name} (${place.chineseName})`
  );

  const html = `
    <div
      class="shanghai-marker-pin ${isSelected ? 'is-selected' : ''}"
      style="
        position:relative;
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${bg};
        color:${textColor};
        border:${borderWidth}px solid ${borderColor};
        box-shadow:${shadow};
        display:flex;
        align-items:center;
        justify-content:center;
        cursor:pointer;
      "
    >
      <span class="sr-only">${srLabel}</span>
      ${innerContent}
      ${hotelCrown}
    </div>
  `;

  return L.divIcon({
    className: 'shanghai-marker-wrapper',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    tooltipAnchor: [0, -size / 2 - 4],
  });
}

export function ShanghaiMap({
  tripData,
  visibleData,
  selectedDay,
  selectedPlaceId,
  onSelectPlace,
  onSelectDay,
  focusTrigger,
  isMobile,
}: ShanghaiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  const [tileStyle, setTileStyle] = useState<TileStyleId>('clean');
  const [includeAirportInBounds, setIncludeAirportInBounds] = useState(false);

  const hasAirportVisible = visibleData.places.some((p) => p.id === 'pvg_airport');
  const hasCityPlaces = visibleData.places.some(
    (p) => p.id !== 'pvg_airport' && !p.isAnytimeDrink
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [31.224, 121.472],
      zoom: 12,
      zoomControl: false,
      preferCanvas: true,
    });

    const initialLayer = L.tileLayer(TILE_LAYERS.clean.url, {
      attribution: TILE_LAYERS.clean.attribution,
      maxZoom: 19,
      subdomains: 'abc',
      className: TILE_LAYERS.clean.className,
    }).addTo(map);

    tileLayerRef.current = initialLayer;
    overlayGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const handleResize = () => {
      map.invalidateSize({ animate: false });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Switch tile layer cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_LAYERS[tileStyle];
    const nextLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
      subdomains: 'abc',
      className: cfg.className ?? '',
    }).addTo(map);

    tileLayerRef.current = nextLayer;
  }, [tileStyle]);

  // Render polylines and markers whenever visibleData or selectedPlaceId changes
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Draw route polylines (white halo casing + vivid colored route line)
    for (const line of visibleData.routePolylines) {
      if (line.points.length < 2) continue;

      L.polyline(line.points, {
        color: '#FFFFFF',
        weight: selectedDay === 'overview' ? 5.5 : 7,
        opacity: selectedDay === 'overview' ? 0.65 : 0.9,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(group);

      L.polyline(line.points, {
        color: line.color,
        weight: selectedDay === 'overview' ? 3 : 4.2,
        opacity: selectedDay === 'overview' ? 0.78 : 0.96,
        dashArray: line.dashed
          ? '8 8'
          : selectedDay === 'overview'
            ? undefined
            : '1 0',
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(group);
    }

    // 2. Draw markers (draw selected marker last for top z-index)
    const sortedPlaces = [...visibleData.places].sort((a, b) => {
      if (a.id === selectedPlaceId) return 1;
      if (b.id === selectedPlaceId) return -1;
      const seqA = visibleData.sequenceByPlaceId[a.id] ?? 999;
      const seqB = visibleData.sequenceByPlaceId[b.id] ?? 999;
      return seqB - seqA;
    });

    for (const place of sortedPlaces) {
      const seq = visibleData.sequenceByPlaceId[place.id];
      const color = visibleData.dayColorByPlaceId[place.id] ?? '#0F1D36';
      const isSelected = place.id === selectedPlaceId;

      const marker = L.marker([place.displayLat, place.displayLng], {
        icon: createCustomMarkerIcon(place, seq, color, isSelected),
        zIndexOffset: isSelected ? 1000 : seq !== undefined ? 500 - seq : 100,
        title: `${place.name} (${place.chineseName})`,
        alt: `${place.name} ${place.chineseName}`,
      });

      const prefix = seq !== undefined ? `#${seq} ` : '';
      const tooltipHtml = `
        <div style="display:flex;flex-direction:column;gap:1px;">
          <span style="font-weight:600;color:#fff;">${escapeHtml(prefix + place.name)}</span>
          <span style="font-size:11px;color:#E2C67E;">${escapeHtml(place.chineseName)}</span>
        </div>
      `;

      marker.bindTooltip(tooltipHtml, {
        direction: 'top',
        offset: [0, -6],
        className: 'shanghai-map-tooltip',
        opacity: 1,
      });

      marker.on('click', () => {
        onSelectPlaceRef.current(place.id);
      });

      marker.addTo(group);
    }
  }, [visibleData, selectedPlaceId, selectedDay]);

  // Fit bounds when selectedDay or focusTrigger or includeAirportInBounds changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const points = getFitBoundsPoints(visibleData.places, {
      excludeAirportWhenOthersExist: !includeAirportInBounds,
    });

    if (points.length === 0) return;

    const paddingTopLeft: L.PointExpression = isMobile ? [28, 72] : [48, 48];
    const paddingBottomRight: L.PointExpression = isMobile ? [28, 220] : [48, 48];

    if (points.length === 1) {
      map.flyTo(points[0], 14, { duration: 0.6 });
    } else {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, {
        paddingTopLeft,
        paddingBottomRight,
        maxZoom: 15,
        animate: true,
        duration: 0.65,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDay, focusTrigger, includeAirportInBounds, isMobile]);

  // Gently pan/zoom when a specific place is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPlaceId) return;

    const place = tripData.placesById[selectedPlaceId];
    if (!place) return;

    const targetZoom = Math.max(map.getZoom(), place.id === 'pvg_airport' ? 12 : 15);
    map.flyTo([place.displayLat, place.displayLng], targetZoom, {
      duration: 0.55,
    });
  }, [selectedPlaceId, tripData.placesById]);

  const handleFitBounds = () => {
    const map = mapRef.current;
    if (!map) return;
    const points = getFitBoundsPoints(visibleData.places, {
      excludeAirportWhenOthersExist: !includeAirportInBounds,
    });
    if (points.length === 1) {
      map.flyTo(points[0], 14, { duration: 0.5 });
    } else if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), {
        paddingTopLeft: isMobile ? [28, 72] : [48, 48],
        paddingBottomRight: isMobile ? [28, 220] : [48, 48],
        maxZoom: 15,
        animate: true,
      });
    }
  };

  return (
    <div
      className="relative w-full h-full bg-[#E9EEF5]"
      data-testid="shanghai-map"
      data-marker-count={visibleData.places.length}
      data-polyline-count={visibleData.routePolylines.length}
      data-selected-day={String(selectedDay)}
    >
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Map Floating Zoom Controls — Top Right (crisp 40px column) */}
      <div
        className={`absolute right-3 z-[400] flex flex-col items-end gap-2 ${
          isMobile ? 'top-15' : 'top-4'
        }`}
      >
        <div className="flex flex-col w-10 bg-white/95 backdrop-blur-md border border-[#0F1D36]/12 rounded-xl shadow-md overflow-hidden">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="ซูมเข้า"
            className="w-10 h-10 flex items-center justify-center text-[#0F1D36] hover:bg-[#0F1D36]/5 active:bg-[#0F1D36]/10 transition-colors border-b border-[#0F1D36]/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="ซูมออก"
            className="w-10 h-10 flex items-center justify-center text-[#0F1D36] hover:bg-[#0F1D36]/5 active:bg-[#0F1D36]/10 transition-colors border-b border-[#0F1D36]/10 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleFitBounds}
            aria-label="จัดมุมกล้องให้พอดีกับเส้นทาง"
            title="จัดมุมกล้องให้พอดีกับเส้นทาง"
            className="w-10 h-10 flex items-center justify-center text-[#0F1D36] hover:bg-[#0F1D36]/5 active:bg-[#0F1D36]/10 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile compact map mode buttons below zoom stack */}
        {isMobile && (
          <>
            <button
              type="button"
              onClick={() =>
                setTileStyle((prev) => (prev === 'clean' ? 'osm' : 'clean'))
              }
              aria-label="สลับสไตล์แผนที่"
              title={`แผนที่ปัจจุบัน: ${TILE_LAYERS[tileStyle].label}`}
              className="w-10 h-10 flex items-center justify-center bg-white/95 backdrop-blur-md border border-[#0F1D36]/12 rounded-xl shadow-md text-[#0F1D36] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[#9B1D30]" />
            </button>

            {hasAirportVisible && hasCityPlaces && (
              <button
                type="button"
                onClick={() => setIncludeAirportInBounds((prev) => !prev)}
                aria-label={
                  includeAirportInBounds
                    ? 'โฟกัสโซนเที่ยวในเมือง'
                    : 'ขยายดูรวมสนามบิน PVG'
                }
                className={`w-10 h-10 flex items-center justify-center backdrop-blur-md border rounded-xl shadow-md transition-colors cursor-pointer ${
                  includeAirportInBounds
                    ? 'bg-[#0F1D36] text-white border-[#0F1D36]'
                    : 'bg-white/95 text-[#0F1D36] border-[#0F1D36]/12'
                }`}
              >
                <Compass className="w-4 h-4 text-[#D4AF37]" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Desktop Top-Left Map Utility Pills (never overlaps right detail drawer) */}
      {!isMobile && (
        <div className="absolute top-4 left-4 z-[400] flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setTileStyle((prev) => (prev === 'clean' ? 'osm' : 'clean'))
            }
            aria-label="สลับสไตล์แผนที่"
            title={`แผนที่ปัจจุบัน: ${TILE_LAYERS[tileStyle].label}`}
            className="h-9 px-3 flex items-center justify-center gap-1.5 bg-white/95 backdrop-blur-md border border-[#0F1D36]/12 rounded-xl shadow-md text-xs font-medium text-[#0F1D36] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-[#9B1D30]" />
            <span>{tileStyle === 'clean' ? 'แผนที่คลีน' : 'OSM สีจริง'}</span>
          </button>

          {hasAirportVisible && hasCityPlaces && (
            <button
              type="button"
              onClick={() => setIncludeAirportInBounds((prev) => !prev)}
              aria-label={
                includeAirportInBounds
                  ? 'โฟกัสโซนเที่ยวในเมือง'
                  : 'ขยายดูรวมสนามบิน PVG'
              }
              className={`h-9 px-3 flex items-center justify-center gap-1.5 backdrop-blur-md border rounded-xl shadow-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                includeAirportInBounds
                  ? 'bg-[#0F1D36] text-white border-[#0F1D36]'
                  : 'bg-white/95 text-[#0F1D36] border-[#0F1D36]/12 hover:bg-[#F8FAFC]'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{includeAirportInBounds ? 'แสดงรวมสนามบิน PVG' : 'โฟกัสโซนในเมือง'}</span>
            </button>
          )}
        </div>
      )}

      {/* Overview Route Legend — Bottom Left on Desktop */}
      {!isMobile && selectedDay === 'overview' && (
        <div className="absolute left-4 bottom-5 z-[400] bg-white/92 backdrop-blur-md border border-[#0F1D36]/12 rounded-xl shadow-md px-3.5 py-2.5 max-w-[340px]">
          <div className="text-[11px] font-semibold text-[#475569] mb-2">
            สีเส้นทางทั้ง 7 วัน (คลิกเพื่อซูมดูรายวัน)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {tripData.days.map((day) => (
              <button
                key={day.day}
                type="button"
                onClick={() => onSelectDay(day.day as SelectedDayView)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-[#0F1D36]/5 text-left transition-colors cursor-pointer whitespace-nowrap"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: DAY_COLORS[day.day] }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-[#0F1D36] font-mono-num">
                  D{day.day}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
