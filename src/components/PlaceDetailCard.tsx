import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
  Sparkles,
  TrainFront,
  X,
} from 'lucide-react';
import type { NormalizedTripData, PlaceItem, SelectedDayView } from '../types/trip';
import {
  buildNavigationUrls,
  formatCopyText,
  getDayContextForPlace,
} from '../utils/tripLogic';
import { CategoryIcon, getRawCategoryLabel } from './CategoryIcon';

interface PlaceDetailCardProps {
  tripData: NormalizedTripData;
  place: PlaceItem;
  selectedDay: SelectedDayView;
  sequence?: number;
  onClose: () => void;
  onSelectDay: (day: SelectedDayView) => void;
  onOpenTaxiCard?: () => void;
}

export function PlaceDetailCard({
  tripData,
  place,
  selectedDay,
  sequence,
  onClose,
  onSelectDay,
  onOpenTaxiCard,
}: PlaceDetailCardProps) {
  const [copiedMode, setCopiedMode] = useState<'chinese' | 'bilingual' | null>(null);

  useEffect(() => {
    setCopiedMode(null);
  }, [place.id]);

  const urls = buildNavigationUrls(place);
  const { dayPlan, routeStop, matchingDays } = getDayContextForPlace(
    tripData,
    place.id,
    selectedDay
  );

  const handleCopy = async (mode: 'chinese' | 'bilingual') => {
    const text = formatCopyText(place, mode);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedMode(mode);
      window.setTimeout(() => {
        setCopiedMode((curr) => (curr === mode ? null : curr));
      }, 2200);
    } catch {
      setCopiedMode(mode);
    }
  };

  const accentColor = dayPlan?.color ?? '#0F1D36';

  return (
    <div
      className="flex flex-col h-full bg-white text-[#0F1D36]"
      data-testid="place-detail-card"
    >
      {/* Header */}
      <div className="px-5 pt-4 pb-3.5 border-b border-[#0F1D36]/10 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1">
            {sequence !== undefined && (
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-white text-[11px] font-bold font-mono-num shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                {sequence}
              </span>
            )}
            <CategoryIcon category={place.rawCategory} className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{getRawCategoryLabel(place.rawCategory)}</span>
            {routeStop && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#0F1D36] shrink-0">
                  {routeStop.timeSlot}
                </span>
              </>
            )}
          </div>

          <h2 className="text-lg font-bold text-[#0F1D36] leading-snug">
            {place.name}
          </h2>
          <p className="text-base font-semibold text-[#9B1D30] mt-0.5 select-all break-words">
            {place.chineseName}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดรายละเอียดสถานที่"
          className="w-10 h-10 -mr-1.5 -mt-1 flex items-center justify-center rounded-xl text-[#475569] hover:text-[#0F1D36] hover:bg-[#0F1D36]/6 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto thin-scrollbar px-5 py-4 space-y-5">
        {/* Essential China Navigation Actions */}
        <section aria-label="เครื่องมือนำทางในจีน">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleCopy('chinese')}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0F1D36] hover:bg-[#182C50] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedMode === 'chinese' ? (
                <>
                  <Check className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>คัดลอกชื่อจีนแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>คัดลอกชื่อจีน (Didi)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy('bilingual')}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F1D36] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedMode === 'bilingual' ? (
                <>
                  <Check className="w-4 h-4 text-[#047857] shrink-0" />
                  <span>คัดลอกชื่อ 2 ภาษาแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#475569] shrink-0" />
                  <span>คัดลอกชื่อจีน + EN</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <a
              href={urls.amap}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-2.5 py-2 rounded-xl bg-[#9B1D30] hover:bg-[#7F1D2C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>Amap จีน</span>
            </a>
            <a
              href={urls.appleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-2.5 py-2 rounded-xl border border-[#0F1D36]/15 hover:bg-[#F8FAFC] text-[#0F1D36] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#475569] shrink-0" />
              <span>Apple Maps</span>
            </a>
            <a
              href={urls.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-2.5 py-2 rounded-xl border border-[#0F1D36]/15 hover:bg-[#F8FAFC] text-[#0F1D36] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#475569] shrink-0" />
              <span>Google Maps</span>
            </a>
          </div>

          {place.id === 'weiting_hotel' && onOpenTaxiCard && (
            <button
              type="button"
              onClick={onOpenTaxiCard}
              className="mt-2.5 w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#C59B48] bg-[#FDF9EF] hover:bg-[#FAF1DC] text-[#0F1D36] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>เปิดการ์ดแท็กซี่ภาษาจีนตัวใหญ่ (ยื่นให้คนขับดู)</span>
            </button>
          )}
        </section>

        {/* Address & Coordinates */}
        <section className="space-y-1.5">
          <div className="flex items-start gap-2.5 text-sm text-[#334155]">
            <MapPin className="w-4 h-4 text-[#9B1D30] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="leading-relaxed break-words">{place.address}</p>
              <p className="text-xs text-[#64748B] font-mono-num mt-0.5">
                {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
              </p>
            </div>
          </div>
          {place.branchHint && (
            <p className="text-xs text-[#0F766E] pl-6.5 leading-relaxed">
              {place.branchHint}
            </p>
          )}
        </section>

        {/* Highlights / Notes */}
        {place.notes && (
          <section className="pt-3 border-t border-[#0F1D36]/8">
            <h3 className="text-xs font-semibold text-[#64748B] mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C59B48]" />
              <span>ไฮไลต์ / เมนูแนะนำและข้อมูลสำคัญ</span>
            </h3>
            <p className="text-sm text-[#1E293B] leading-relaxed">{place.notes}</p>
          </section>
        )}

        {/* Activities for this stop */}
        {routeStop && routeStop.activities.length > 0 && (
          <section className="pt-3 border-t border-[#0F1D36]/8">
            <h3 className="text-xs font-semibold text-[#64748B] mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0F1D36]" />
              <span>
                กิจกรรมช่วง{routeStop.timeSlot} (Day {routeStop.day})
              </span>
            </h3>
            <ul className="space-y-1.5 text-sm text-[#1E293B]">
              {routeStop.activities.map((act, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-[#9B1D30] font-semibold mt-0.5">•</span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Day Transport & Queue Tips */}
        {dayPlan && dayPlan.transportAndTips.length > 0 && (
          <section className="pt-3 border-t border-[#0F1D36]/8">
            <h3 className="text-xs font-semibold text-[#64748B] mb-2 flex items-center gap-1.5">
              <TrainFront className="w-3.5 h-3.5 text-[#0F1D36]" />
              <span>
                คำแนะนำการเดินทาง Day {dayPlan.day} ({dayPlan.groupSizeLabel})
              </span>
            </h3>
            <ul className="space-y-2 text-sm text-[#334155]">
              {dayPlan.transportAndTips.map((tip, idx) => (
                <li
                  key={idx}
                  className="bg-[#F8FAFC] border border-[#0F1D36]/8 rounded-xl px-3 py-2 leading-relaxed"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Appears on Days */}
        {matchingDays.length > 0 && !place.isAnytimeDrink && (
          <section className="pt-3 border-t border-[#0F1D36]/8">
            <div className="text-xs font-semibold text-[#64748B] mb-2">
              อยู่ในแผนการเดินทางวันไหนบ้าง
            </div>
            <div className="flex flex-wrap gap-2">
              {matchingDays.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => onSelectDay(d.day as SelectedDayView)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#0F1D36]/12 hover:bg-[#F8FAFC] text-xs font-medium text-[#0F1D36] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                    aria-hidden="true"
                  />
                  <span>
                    Day {d.day} · {d.shortDate}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
