import {
  ChevronRight,
  Coffee,
  CreditCard,
  CupSoda,
  MapPin,
  RotateCcw,
  ShoppingBag,
  TrainFront,
  Users,
} from 'lucide-react';
import type {
  FilterCategory,
  NormalizedTripData,
  SelectedDayView,
} from '../types/trip';
import { CATEGORY_META, type VisibleMapData } from '../utils/tripLogic';
import { CategoryIcon } from './CategoryIcon';

interface ItinerarySidebarProps {
  tripData: NormalizedTripData;
  visibleData: VisibleMapData;
  selectedDay: SelectedDayView;
  selectedPlaceId: string | null;
  activeCategories: Set<FilterCategory>;
  onToggleCategory: (cat: FilterCategory) => void;
  onResetCategories: () => void;
  onSelectDay: (day: SelectedDayView) => void;
  onSelectPlace: (placeId: string) => void;
  onOpenSurvivalModal: (tab: 'taxi' | 'flights' | 'tips') => void;
}

export function ItinerarySidebar({
  tripData,
  visibleData,
  selectedDay,
  selectedPlaceId,
  activeCategories,
  onToggleCategory,
  onResetCategories,
  onSelectDay,
  onSelectPlace,
  onOpenSurvivalModal,
}: ItinerarySidebarProps) {
  const currentDayPlan =
    selectedDay === 'overview'
      ? null
      : tripData.days.find((d) => d.day === selectedDay) ?? null;

  const hasNoVisibleMarkers = visibleData.places.length === 0;

  return (
    <div className="flex flex-col h-full bg-white text-[#0F1D36]">
      {/* Category Filter Strip */}
      <div className="px-4 py-3 border-b border-[#0F1D36]/10 bg-[#FAFBFD]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#475569]">
            กรองประเภทสถานที่ ({visibleData.places.length} จุดบนแผนที่)
          </span>
          {activeCategories.size < CATEGORY_META.length && (
            <button
              type="button"
              onClick={onResetCategories}
              className="text-xs font-medium text-[#9B1D30] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>แสดงทั้งหมด</span>
            </button>
          )}
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="กรองประเภทสถานที่"
        >
          {CATEGORY_META.map((cat) => {
            const isActive = activeCategories.has(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onToggleCategory(cat.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11.5px] font-medium flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0F1D36] text-white border-[#0F1D36]'
                    : 'bg-white text-[#475569] border-[#0F1D36]/12 hover:bg-[#F1F5F9]'
                }`}
              >
                <CategoryIcon category={cat.id} className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Itinerary Body */}
      <div className="flex-1 overflow-y-auto thin-scrollbar">
        {hasNoVisibleMarkers ? (
          <div className="px-5 py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#0F1D36]">
              ไม่ได้เลือกหมวดหมู่สถานที่ใดไว้
            </p>
            <p className="text-xs text-[#64748B]">
              เปิดอย่างน้อย 1 หมวดหมู่ด้านบนเพื่อแสดงหมุดและเส้นทางบนแผนที่
            </p>
            <button
              type="button"
              onClick={onResetCategories}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#9B1D30] hover:bg-[#7F1D2C] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              รีเซ็ตตัวกรองทั้งหมด
            </button>
          </div>
        ) : currentDayPlan === null ? (
          /* OVERVIEW MODE */
          <div className="divide-y divide-[#0F1D36]/8">
            {/* Overview Hero Summary */}
            <div className="px-5 py-4 bg-gradient-to-br from-[#0F1D36] to-[#1A2F55] text-white">
              <div className="flex items-center gap-2 text-xs text-[#E2C67E] font-medium mb-1">
                <span>{tripData.datesLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{tripData.totalDays} วัน</span>
                <span aria-hidden="true">·</span>
                <span>สมาชิก 3 → 5 → 6 คน</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                แผนที่ทริปเซี่ยงไฮ้ 2026
              </h1>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                ที่พักหลัก: Weiting Hotel (Quxi Rd., Huangpu) · เลือกดูรายวันด้านล่างหรือกดที่หมุดบนแผนที่เพื่อคัดลอกชื่อจีนและเปิด Amap
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSurvivalModal('taxi')}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#C59B48] hover:bg-[#B48A38] text-[#0F1D36] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>การ์ดแท็กซี่โรงแรม (ภาษาจีน)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectPlace('weiting_hotel')}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#E2C67E]" />
                  <span>ปักหมุดโรงแรม</span>
                </button>
              </div>
            </div>

            {/* 7-Day Itinerary Selector List */}
            <div className="px-4 py-4">
              <h2 className="text-xs font-semibold text-[#64748B] px-1 mb-2.5">
                แผนการเดินทางทั้ง 7 วัน (เลือกวันเพื่อซูมเส้นทาง)
              </h2>
              <div className="space-y-2">
                {tripData.days.map((day) => (
                  <button
                    key={day.day}
                    type="button"
                    onClick={() => onSelectDay(day.day as SelectedDayView)}
                    className="w-full text-left p-3.5 rounded-xl border border-[#0F1D36]/10 hover:border-[#0F1D36]/25 hover:bg-[#F8FAFC] transition-colors flex items-start gap-3 group cursor-pointer"
                  >
                    <div
                      className="w-10 h-10 rounded-xl text-white flex flex-col items-center justify-center shrink-0 font-mono-num"
                      style={{ backgroundColor: day.color }}
                    >
                      <span className="text-[10px] leading-none opacity-85">DAY</span>
                      <span className="text-base font-bold leading-tight">{day.day}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-[#64748B]">
                        <span className="font-semibold text-[#0F1D36]">
                          {day.shortDate} ({day.dayOfWeek})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {day.groupSizeLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">
                          {day.routeStops.length} จุดหลัก
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#0F1D36] mt-1 leading-snug">
                        {day.theme}
                      </p>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F1D36] mt-2 shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            {/* Anytime Drinks Quick List */}
            {activeCategories.has('drinks') && (
              <div className="px-5 py-4 bg-[#FAFBFD]">
                <h2 className="text-xs font-semibold text-[#0F766E] mb-2.5 flex items-center gap-1.5">
                  <CupSoda className="w-3.5 h-3.5" />
                  <span>ร้านเครื่องดื่มแวะได้ตลอดทริป (กดเพื่อเปิด Amap / คัดลอกชื่อจีน)</span>
                </h2>
                <div className="space-y-1.5">
                  {tripData.anytimeDrinks.map((drink) => (
                    <button
                      key={drink.id}
                      type="button"
                      onClick={() => onSelectPlace(drink.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        selectedPlaceId === drink.id
                          ? 'bg-[#EFFCF9] border-[#0F766E]'
                          : 'bg-white border-[#0F1D36]/10 hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F1D36]">
                          <span>{drink.name}</span>
                          <span className="text-xs font-medium text-[#0F766E]">
                            {drink.chineseName}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] truncate mt-0.5">
                          {drink.notes}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* SINGLE-DAY VIEW */
          <div className="divide-y divide-[#0F1D36]/8">
            {/* Day Header */}
            <div className="px-5 py-4 bg-[#FAFBFD]">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 text-xs text-[#475569]">
                  <span
                    className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-white font-bold font-mono-num"
                    style={{ backgroundColor: currentDayPlan.color }}
                  >
                    Day {currentDayPlan.day}
                  </span>
                  <span className="font-semibold text-[#0F1D36]">
                    {currentDayPlan.shortDate} ({currentDayPlan.dayOfWeek})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#9B1D30]">
                    <Users className="w-3.5 h-3.5" />
                    {currentDayPlan.groupSizeLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDay('overview')}
                  className="text-xs font-medium text-[#475569] hover:text-[#0F1D36] cursor-pointer whitespace-nowrap"
                >
                  ดูภาพรวม
                </button>
              </div>
              <h1 className="text-base font-bold text-[#0F1D36] leading-snug">
                {currentDayPlan.theme}
              </h1>
            </div>

            {/* Ordered Route Timeline */}
            <div className="px-5 py-4 space-y-4">
              <h2 className="text-xs font-semibold text-[#64748B]">
                ลำดับเส้นทางและตารางเวลา ({currentDayPlan.routeStops.length} จุดตามเส้นทาง)
              </h2>

              {currentDayPlan.schedule.map((slot, slotIdx) => {
                const stopsInSlot = currentDayPlan.routeStops.filter(
                  (s) => s.timeSlot === slot.time_slot
                );

                return (
                  <div key={`${slot.time_slot}-${slotIdx}`} className="space-y-2">
                    <div className="text-xs font-bold text-[#9B1D30] flex items-center gap-2">
                      <span>{slot.time_slot}</span>
                      <span className="h-px flex-1 bg-[#0F1D36]/10" aria-hidden="true" />
                    </div>

                    <ul className="space-y-1 text-xs text-[#475569] leading-relaxed pl-1">
                      {slot.activities.map((act, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#94A3B8]">•</span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>

                    {stopsInSlot.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {stopsInSlot.map((stop) => {
                          const isVisible = activeCategories.has(
                            stop.place.filterCategory
                          );
                          const isSelected = selectedPlaceId === stop.place.id;

                          return (
                            <button
                              key={`${stop.place.id}-${stop.sequence}`}
                              type="button"
                              onClick={() => onSelectPlace(stop.place.id)}
                              className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center gap-3 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FDF9EF] border-[#C59B48]'
                                  : isVisible
                                    ? 'bg-white border-[#0F1D36]/10 hover:bg-[#F8FAFC]'
                                    : 'bg-[#F8FAFC] border-dashed border-[#0F1D36]/12 opacity-60'
                              }`}
                            >
                              <span
                                className="w-7 h-7 rounded-full text-white text-xs font-bold font-mono-num flex items-center justify-center shrink-0"
                                style={{ backgroundColor: currentDayPlan.color }}
                              >
                                {stop.sequence}
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-semibold text-[#0F1D36] truncate">
                                  {stop.place.name}
                                </div>
                                <div className="text-xs text-[#64748B] truncate">
                                  {stop.place.chineseName}
                                </div>
                              </div>

                              <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Extra Day Locations (Cafes, Restaurants, Shops tagged on this day) */}
            {currentDayPlan.extraPlaces.filter((p) =>
              activeCategories.has(p.filterCategory)
            ).length > 0 && (
              <div className="px-5 py-4 space-y-2.5">
                <h2 className="text-xs font-semibold text-[#64748B]">
                  จุดแวะเพิ่มเติมในแผนที่วันนี้ (คาเฟ่ / อาหาร / ช้อปปิ้ง)
                </h2>
                <div className="space-y-1.5">
                  {currentDayPlan.extraPlaces
                    .filter((p) => activeCategories.has(p.filterCategory))
                    .map((place) => {
                      const isSelected = selectedPlaceId === place.id;
                      return (
                        <button
                          key={place.id}
                          type="button"
                          onClick={() => onSelectPlace(place.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-[#FDF9EF] border-[#C59B48]'
                              : 'bg-white border-[#0F1D36]/10 hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-full border flex items-center justify-center shrink-0"
                            style={{
                              borderColor: currentDayPlan.color,
                              color: currentDayPlan.color,
                            }}
                          >
                            <CategoryIcon
                              category={place.rawCategory}
                              className="w-3.5 h-3.5"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-[#0F1D36] truncate">
                              {place.name}
                            </div>
                            <div className="text-xs text-[#64748B] truncate">
                              {place.chineseName}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Day Transport & Survival Tips */}
            <div className="px-5 py-4 space-y-3 bg-[#FAFBFD]">
              <div>
                <h2 className="text-xs font-semibold text-[#0F1D36] mb-2 flex items-center gap-1.5">
                  <TrainFront className="w-3.5 h-3.5 text-[#9B1D30]" />
                  <span>คำแนะนำการเดินทางและคิววันนี้</span>
                </h2>
                <ul className="space-y-1.5 text-xs text-[#334155]">
                  {currentDayPlan.transportAndTips.map((tip, i) => (
                    <li
                      key={i}
                      className="bg-white border border-[#0F1D36]/10 rounded-xl px-3 py-2 leading-relaxed"
                    >
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              {currentDayPlan.foodAndCafes.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-semibold text-[#0F1D36] mb-1.5 flex items-center gap-1.5">
                    <Coffee className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>อาหารและคาเฟ่แนะนำ</span>
                  </h3>
                  <ul className="space-y-1 text-xs text-[#475569] leading-relaxed">
                    {currentDayPlan.foodAndCafes.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-[#B45309]">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {currentDayPlan.shopping.length > 0 && (
                <div className="pt-2">
                  <h3 className="text-xs font-semibold text-[#0F1D36] mb-1.5 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#6D28D9]" />
                    <span>ช้อปปิ้งและของฝาก</span>
                  </h3>
                  <ul className="space-y-1 text-xs text-[#475569] leading-relaxed">
                    {currentDayPlan.shopping.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-[#6D28D9]">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
