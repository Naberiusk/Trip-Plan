import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, RefreshCw } from 'lucide-react';
import type {
  FilterCategory,
  NormalizedTripData,
  RawLocationsData,
  RawPlanData,
  SelectedDayView,
} from './types/trip';
import {
  ALL_FILTER_CATEGORIES,
  buildTripData,
  DAY_COLORS,
  getVisibleMapData,
} from './utils/tripLogic';
import { ShanghaiMap } from './components/ShanghaiMap';
import { ItinerarySidebar } from './components/ItinerarySidebar';
import { PlaceDetailCard } from './components/PlaceDetailCard';
import {
  TripSurvivalModal,
  type SurvivalTab,
} from './components/TripSurvivalModal';
import {
  MobileBottomSheet,
  type SheetSnap,
} from './components/MobileBottomSheet';

const PLAN_ASSET_URL = `${import.meta.env.BASE_URL}assets/aistudio/plan_54b2ab66.json`;
const LOCATIONS_ASSET_URL = `${import.meta.env.BASE_URL}assets/aistudio/locations_497980ca.json`;
const SOUVENIR_STORAGE_KEY = 'shanghai_trip_2026_souvenirs_v1';

const DAY_OPTIONS: Array<{ value: SelectedDayView; label: string; shortLabel: string }> = [
  { value: 'overview', label: 'ภาพรวม 7 วัน', shortLabel: 'ภาพรวม' },
  { value: 1, label: 'Day 1', shortLabel: 'D1' },
  { value: 2, label: 'Day 2', shortLabel: 'D2' },
  { value: 3, label: 'Day 3', shortLabel: 'D3' },
  { value: 4, label: 'Day 4', shortLabel: 'D4' },
  { value: 5, label: 'Day 5', shortLabel: 'D5' },
  { value: 6, label: 'Day 6', shortLabel: 'D6' },
  { value: 7, label: 'Day 7', shortLabel: 'D7' },
];

function loadSavedSouvenirs(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(SOUVENIR_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [tripData, setTripData] = useState<NormalizedTripData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedDay, setSelectedDay] = useState<SelectedDayView>('overview');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [activeCategories, setActiveCategories] = useState<Set<FilterCategory>>(
    () => new Set(ALL_FILTER_CATEGORIES)
  );
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<SurvivalTab>('taxi');
  const [checkedSouvenirs, setCheckedSouvenirs] = useState<Record<string, boolean>>(
    () => loadSavedSouvenirs()
  );

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [mobileSnap, setMobileSnap] = useState<SheetSnap>('peek');

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const fetchTripData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [planRes, locRes] = await Promise.all([
        fetch(PLAN_ASSET_URL),
        fetch(LOCATIONS_ASSET_URL),
      ]);
      if (!planRes.ok || !locRes.ok) {
        throw new Error('ไม่สามารถโหลดไฟล์ข้อมูลแผนการเดินทางได้');
      }
      const [planJson, locJson] = (await Promise.all([
        planRes.json(),
        locRes.json(),
      ])) as [RawPlanData, RawLocationsData];
      setTripData(buildTripData(planJson, locJson));
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการโหลดข้อมูลทริป'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTripData();
  }, [fetchTripData]);

  const visibleData = useMemo(() => {
    if (!tripData) {
      return {
        places: [],
        routePolylines: [],
        sequenceByPlaceId: {},
        dayColorByPlaceId: {},
      };
    }
    return getVisibleMapData(tripData, selectedDay, activeCategories);
  }, [tripData, selectedDay, activeCategories]);

  const selectedPlace =
    tripData && selectedPlaceId ? tripData.placesById[selectedPlaceId] ?? null : null;

  const handleSelectDay = useCallback((day: SelectedDayView) => {
    setSelectedDay(day);
    setSelectedPlaceId(null);
    setFocusTrigger((n) => n + 1);
  }, []);

  const handleSelectPlace = useCallback(
    (placeId: string) => {
      setSelectedPlaceId(placeId);
      if (isMobile) {
        setMobileSnap('half');
      }
    },
    [isMobile]
  );

  const handleToggleCategory = useCallback((cat: FilterCategory) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const handleResetCategories = useCallback(() => {
    setActiveCategories(new Set(ALL_FILTER_CATEGORIES));
  }, []);

  const handleOpenSurvivalModal = useCallback((tab: SurvivalTab) => {
    setModalTab(tab);
    setModalOpen(true);
  }, []);

  const handleToggleSouvenir = useCallback((id: string) => {
    setCheckedSouvenirs((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(SOUVENIR_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleFocusPlaceFromModal = useCallback(
    (placeId: string) => {
      if (!tripData) return;
      const place = tripData.placesById[placeId];
      if (!place) return;
      setActiveCategories((prev) => {
        if (prev.has(place.filterCategory)) return prev;
        const next = new Set(prev);
        next.add(place.filterCategory);
        return next;
      });
      if (
        selectedDay !== 'overview' &&
        !place.days.includes(selectedDay) &&
        !place.isAnytimeDrink
      ) {
        setSelectedDay('overview');
      }
      setSelectedPlaceId(placeId);
      if (isMobile) {
        setMobileSnap('half');
      }
    },
    [tripData, selectedDay, isMobile]
  );

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#0F1D36] text-white gap-3 px-6">
        <div className="font-display text-2xl font-bold tracking-tight text-white">
          Shanghai <span className="text-[#D4AF37]">2026</span>
        </div>
        <p className="text-sm text-slate-300">กำลังโหลดแผนที่และแผนการเดินทาง 7 วัน...</p>
      </div>
    );
  }

  if (loadError || !tripData) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F6F7F9] text-[#0F1D36] gap-4 px-6 text-center">
        <h1 className="text-lg font-bold">ไม่สามารถโหลดข้อมูลทริปได้</h1>
        <p className="text-sm text-[#64748B] max-w-md">{loadError}</p>
        <button
          type="button"
          onClick={() => void fetchTripData()}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F1D36] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>ลองใหม่อีกครั้ง</span>
        </button>
      </div>
    );
  }

  const activeDayPlan =
    selectedDay === 'overview'
      ? null
      : tripData.days.find((d) => d.day === selectedDay) ?? null;

  const mobilePeekTitle = selectedPlace
    ? selectedPlace.name
    : activeDayPlan
      ? `Day ${activeDayPlan.day} · ${activeDayPlan.shortDate} (${activeDayPlan.groupSizeLabel})`
      : 'Shanghai Trip 2026 (ภาพรวม 7 วัน)';

  const mobilePeekSubtitle = selectedPlace
    ? `${selectedPlace.chineseName} · แตะเพื่อดูปุ่มคัดลอกและ Amap`
    : activeDayPlan
      ? activeDayPlan.theme
      : `16–22 ธ.ค. 2026 · ${visibleData.places.length} จุดบนแผนที่`;

  const mobilePeekColor = activeDayPlan ? activeDayPlan.color : '#9B1D30';

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#F6F7F9] text-[#0F1D36]">
      {/* Top Bar — 3 Clean Zones, single-row, compact */}
      <header className="h-[52px] lg:h-[58px] shrink-0 bg-[#0F1D36] text-white border-b border-[#D4AF37]/25 px-3.5 lg:px-5 flex items-center justify-between gap-4 z-[600]">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectDay('overview')}
          className="font-display text-lg lg:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer flex items-baseline gap-1.5"
        >
          <span>Shanghai</span>
          <span className="text-[#D4AF37]">2026</span>
        </button>

        {/* Zone 2: Desktop Day Selector */}
        <nav
          aria-label="เลือกดูแผนการเดินทางรายวัน"
          className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {DAY_OPTIONS.map((opt) => {
            const isActive = selectedDay === opt.value;
            const dayColor =
              typeof opt.value === 'number' ? DAY_COLORS[opt.value] : '#9B1D30';

            return (
              <button
                key={String(opt.value)}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectDay(opt.value)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0F1D36] shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {typeof opt.value === 'number' && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: dayColor }}
                    aria-hidden="true"
                  />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Trip Info & Survival Modal) */}
        <button
          type="button"
          onClick={() => handleOpenSurvivalModal('taxi')}
          className="min-h-[38px] lg:min-h-[40px] px-3 lg:px-4 py-1.5 rounded-xl bg-[#9B1D30] hover:bg-[#B22238] border border-[#D4AF37]/40 text-white text-xs lg:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Briefcase className="w-4 h-4 text-[#FDE68A] shrink-0" />
          <span className="hidden sm:inline">ข้อมูลทริป & การ์ดแท็กซี่</span>
          <span className="sm:hidden">ข้อมูลทริป</span>
        </button>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Desktop Left Sidebar */}
        <aside
          aria-label="ตารางการเดินทางและตัวกรอง"
          className="hidden lg:flex lg:flex-col w-[400px] xl:w-[430px] shrink-0 border-r border-[#0F1D36]/12 bg-white z-20 shadow-sm"
        >
          <ItinerarySidebar
            tripData={tripData}
            visibleData={visibleData}
            selectedDay={selectedDay}
            selectedPlaceId={selectedPlaceId}
            activeCategories={activeCategories}
            onToggleCategory={handleToggleCategory}
            onResetCategories={handleResetCategories}
            onSelectDay={handleSelectDay}
            onSelectPlace={handleSelectPlace}
            onOpenSurvivalModal={handleOpenSurvivalModal}
          />
        </aside>

        {/* Interactive Map Stage */}
        <section
          aria-label="แผนที่เมืองเซี่ยงไฮ้"
          className="flex-1 relative min-w-0 h-full"
        >
          {/* Mobile Floating Day Selector Strip */}
          <nav
            aria-label="เลือกวันบนมือถือ"
            className="lg:hidden absolute top-2.5 inset-x-2.5 z-[420] bg-white/94 backdrop-blur-md border border-[#0F1D36]/12 rounded-xl shadow-md p-1 flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {DAY_OPTIONS.map((opt) => {
              const isActive = selectedDay === opt.value;
              const dayColor =
                typeof opt.value === 'number' ? DAY_COLORS[opt.value] : '#9B1D30';
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectDay(opt.value)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1D36] text-white'
                      : 'text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {typeof opt.value === 'number' && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: dayColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{opt.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          <ShanghaiMap
            tripData={tripData}
            visibleData={visibleData}
            selectedDay={selectedDay}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={handleSelectPlace}
            onSelectDay={handleSelectDay}
            focusTrigger={focusTrigger}
            isMobile={isMobile}
          />

          {/* Desktop Floating Detail Panel when a Place is Selected */}
          {!isMobile && selectedPlace && (
            <div className="hidden lg:block absolute top-4 right-16 bottom-4 w-[380px] max-w-[calc(100%-5.5rem)] z-[450] rounded-2xl shadow-2xl border border-[#0F1D36]/15 overflow-hidden bg-white/98 backdrop-blur-md">
              <PlaceDetailCard
                tripData={tripData}
                place={selectedPlace}
                selectedDay={selectedDay}
                sequence={visibleData.sequenceByPlaceId[selectedPlace.id]}
                onClose={() => setSelectedPlaceId(null)}
                onSelectDay={handleSelectDay}
                onOpenTaxiCard={() => handleOpenSurvivalModal('taxi')}
              />
            </div>
          )}
        </section>

        {/* Mobile Bottom Sheet */}
        {isMobile && (
          <MobileBottomSheet
            snap={mobileSnap}
            onChangeSnap={setMobileSnap}
            peekTitle={mobilePeekTitle}
            peekSubtitle={mobilePeekSubtitle}
            peekAccentColor={mobilePeekColor}
          >
            {selectedPlace ? (
              <PlaceDetailCard
                tripData={tripData}
                place={selectedPlace}
                selectedDay={selectedDay}
                sequence={visibleData.sequenceByPlaceId[selectedPlace.id]}
                onClose={() => setSelectedPlaceId(null)}
                onSelectDay={handleSelectDay}
                onOpenTaxiCard={() => handleOpenSurvivalModal('taxi')}
              />
            ) : (
              <ItinerarySidebar
                tripData={tripData}
                visibleData={visibleData}
                selectedDay={selectedDay}
                selectedPlaceId={selectedPlaceId}
                activeCategories={activeCategories}
                onToggleCategory={handleToggleCategory}
                onResetCategories={handleResetCategories}
                onSelectDay={handleSelectDay}
                onSelectPlace={handleSelectPlace}
                onOpenSurvivalModal={handleOpenSurvivalModal}
              />
            )}
          </MobileBottomSheet>
        )}
      </main>

      {/* Trip Info & Survival Modal */}
      <TripSurvivalModal
        isOpen={modalOpen}
        activeTab={modalTab}
        tripData={tripData}
        checkedSouvenirs={checkedSouvenirs}
        onChangeTab={setModalTab}
        onToggleSouvenir={handleToggleSouvenir}
        onClose={() => setModalOpen(false)}
        onFocusPlaceOnMap={handleFocusPlaceFromModal}
      />
    </div>
  );
}
