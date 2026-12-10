import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Expand,
  Gift,
  MapPin,
  Minimize2,
  Navigation,
  Plane,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import type { NormalizedTripData } from '../types/trip';
import { buildNavigationUrls } from '../utils/tripLogic';

export type SurvivalTab = 'taxi' | 'flights' | 'tips';

interface TripSurvivalModalProps {
  isOpen: boolean;
  activeTab: SurvivalTab;
  tripData: NormalizedTripData;
  checkedSouvenirs: Record<string, boolean>;
  onChangeTab: (tab: SurvivalTab) => void;
  onToggleSouvenir: (id: string) => void;
  onClose: () => void;
  onFocusPlaceOnMap: (placeId: string) => void;
}

export function TripSurvivalModal({
  isOpen,
  activeTab,
  tripData,
  checkedSouvenirs,
  onChangeTab,
  onToggleSouvenir,
  onClose,
  onFocusPlaceOnMap,
}: TripSurvivalModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fullscreenTaxiCard, setFullscreenTaxiCard] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFullscreenTaxiCard(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fullscreenTaxiCard) {
          setFullscreenTaxiCard(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, fullscreenTaxiCard, onClose]);

  if (!isOpen) return null;

  const { accommodation, flights, generalTips, souvenirs, groupSizeProgression } =
    tripData;
  const hotelUrls = buildNavigationUrls({
    name: accommodation.name,
    chineseName: accommodation.chineseName,
    lat: accommodation.lat,
    lng: accommodation.lng,
    amapUrl: accommodation.amapUrl,
  });

  const handleCopy = async (key: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2200);
    } catch {
      setCopiedKey(key);
    }
  };

  const completedSouvenirs = souvenirs.filter((s) => checkedSouvenirs[s.id]).length;

  // Fullscreen Taxi Card Presentation Mode (ideal for showing directly to Shanghai taxi/Didi drivers)
  if (fullscreenTaxiCard) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="การ์ดแท็กซี่โรงแรมเต็มจอ"
        className="fixed inset-0 z-[1100] bg-[#0F1D36] text-white flex flex-col justify-between p-6 sm:p-10"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#E2C67E]">
            HOTEL TAXI CARD · SHANGHAI
          </span>
          <button
            type="button"
            onClick={() => setFullscreenTaxiCard(false)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
            <span>ย่อกลับ</span>
          </button>
        </div>

        <div className="max-w-3xl mx-auto text-center space-y-6 my-auto">
          <p className="text-xl sm:text-2xl font-medium text-[#E2C67E]">
            您好，请带我去这家酒店，谢谢！
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold leading-tight tracking-wide text-white select-all">
            {accommodation.chineseName}
          </h2>
          <div className="pt-4 border-t border-white/20">
            <p className="text-2xl sm:text-4xl font-bold text-[#FDE68A] leading-snug select-all">
              {accommodation.chineseAddress}
            </p>
            <p className="text-base sm:text-lg text-slate-300 mt-3">
              {accommodation.name} · {accommodation.location}
            </p>
          </div>
        </div>

        <div className="text-center text-xs text-slate-400">
          กดปุ่ม &ldquo;ย่อกลับ&rdquo; หรือ Esc เพื่อกลับไปยังหน้าข้อมูลทริป
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-[#0F1D36]/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ข้อมูลสำคัญและการ์ดแท็กซี่ทริปเซี่ยงไฮ้"
        className="w-full sm:max-w-2xl max-h-[90vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#0F1D36]/15 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#0F1D36] text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold leading-snug">
              ข้อมูลสำคัญสำหรับการเดินทาง
            </h2>
            <p className="text-xs text-[#E2C67E]">
              Shanghai Trip 2026 · 16–22 ธ.ค. 2026
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างข้อมูลทริป"
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="หมวดหมู่ข้อมูลทริป"
          className="grid grid-cols-3 border-b border-[#0F1D36]/10 bg-[#FAFBFD] p-1.5 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'taxi'}
            onClick={() => onChangeTab('taxi')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'taxi'
                ? 'bg-[#0F1D36] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#0F1D36]/6'
            }`}
          >
            <CreditCard className="w-4 h-4 shrink-0" />
            <span>การ์ดแท็กซี่</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'flights'}
            onClick={() => onChangeTab('flights')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'flights'
                ? 'bg-[#0F1D36] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#0F1D36]/6'
            }`}
          >
            <Plane className="w-4 h-4 shrink-0" />
            <span>เที่ยวบิน</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tips'}
            onClick={() => onChangeTab('tips')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'tips'
                ? 'bg-[#0F1D36] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#0F1D36]/6'
            }`}
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>ทิปส์ & ของฝาก</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto thin-scrollbar p-5">
          {activeTab === 'taxi' && (
            <div className="space-y-4">
              {/* High-Contrast Chinese Hotel Taxi Card */}
              <div className="rounded-2xl bg-[#0F1D36] text-white p-5 sm:p-6 border border-[#C59B48]/60 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#E2C67E]">
                    ยื่นให้คนขับแท็กซี่ / Didi ดูได้ทันที
                  </span>
                  <button
                    type="button"
                    onClick={() => setFullscreenTaxiCard(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/22 text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Expand className="w-3.5 h-3.5 text-[#E2C67E]" />
                    <span>ขยายเต็มจอ</span>
                  </button>
                </div>

                <p className="text-sm text-[#E2C67E] font-medium">
                  您好，请带我去这家酒店，谢谢！
                </p>

                <div className="space-y-2">
                  <div className="text-2xl sm:text-3xl font-bold leading-snug tracking-wide text-white select-all">
                    {accommodation.chineseName}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-[#FDE68A] select-all">
                    {accommodation.chineseAddress}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/15 text-xs sm:text-sm text-slate-300">
                  {accommodation.name} · {accommodation.location}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'hotel_cn',
                      `${accommodation.chineseName} ${accommodation.chineseAddress}`
                    )
                  }
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F1D36] hover:bg-[#1B3158] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedKey === 'hotel_cn' ? (
                    <>
                      <Check className="w-4 h-4 text-[#D4AF37]" />
                      <span>คัดลอกชื่อและที่อยู่จีนแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#D4AF37]" />
                      <span>คัดลอกชื่อ + ที่อยู่จีน</span>
                    </>
                  )}
                </button>

                <a
                  href={hotelUrls.amap}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#9B1D30] hover:bg-[#7F1D2C] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>เปิดพิกัดโรงแรมใน Amap</span>
                </a>
              </div>

              {/* Check-in / Check-out Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#0F1D36]/10 p-3.5">
                  <div className="text-xs font-semibold text-[#64748B]">เวลาเช็คอิน</div>
                  <div className="text-sm font-semibold text-[#0F1D36] mt-1">
                    {accommodation.checkIn}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#0F1D36]/10 p-3.5">
                  <div className="text-xs font-semibold text-[#64748B]">เวลาเช็คเอาต์</div>
                  <div className="text-sm font-semibold text-[#0F1D36] mt-1">
                    {accommodation.checkOut}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'flights' && (
            <div className="space-y-5">
              {/* Flight Schedule */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold text-[#0F1D36] flex items-center gap-2">
                  <Plane className="w-4 h-4 text-[#9B1D30]" />
                  <span>ตารางเที่ยวบินขาไป – ขากลับ</span>
                </h3>

                <div className="space-y-2.5">
                  {/* Inbound Group 1 */}
                  <div className="rounded-xl border border-[#0F1D36]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-[#9B1D30]">
                        ขาไป กลุ่มที่ 1 (3 คน) · 16 ธ.ค. 2026
                      </div>
                      <div className="text-base font-bold text-[#0F1D36] font-mono-num mt-0.5">
                        {flights.inboundGroup1.flight_number}
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <div className="text-sm font-bold text-[#0F1D36] font-mono-num">
                        ถึง {flights.inboundGroup1.arrival_airport} เวลา{' '}
                        {flights.inboundGroup1.arrival_time} น.
                      </div>
                      <div className="text-xs text-[#64748B]">
                        Pudong International Airport
                      </div>
                    </div>
                  </div>

                  {/* Inbound Group 2 */}
                  <div className="rounded-xl border border-[#0F1D36]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-[#B45309]">
                        ขาไป กลุ่มที่ 2 (เพื่อน 2 คนสมทบ) · 17 ธ.ค. 2026
                      </div>
                      <div className="text-base font-bold text-[#0F1D36] font-mono-num mt-0.5">
                        {flights.inboundGroup2.flight_number}
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <div className="text-sm font-bold text-[#0F1D36] font-mono-num">
                        ถึง {flights.inboundGroup2.arrival_airport} เวลา{' '}
                        {flights.inboundGroup2.arrival_time} น.
                      </div>
                      <div className="text-xs text-[#64748B]">
                        นั่ง Metro เข้าเมือง (~1 ชม.)
                      </div>
                    </div>
                  </div>

                  {/* Outbound All */}
                  <div className="rounded-xl border border-[#0F1D36]/15 bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-[#047857]">
                        ขากลับ ครบทีม 6 คน · 22 ธ.ค. 2026
                      </div>
                      <div className="text-base font-bold text-[#0F1D36] font-mono-num mt-0.5">
                        {flights.outboundAll.flight_number}
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <div className="text-sm font-bold text-[#0F1D36] font-mono-num">
                        ออก {flights.outboundAll.departure_airport} เวลา{' '}
                        {flights.outboundAll.departure_time} น.
                      </div>
                      <div className="text-xs text-[#64748B]">
                        รับกระเป๋าที่โรงแรม 17:00 น. ไปสนามบิน
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Group Size Progression */}
              <section className="space-y-2.5 pt-2 border-t border-[#0F1D36]/10">
                <h3 className="text-sm font-bold text-[#0F1D36] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0F1D36]" />
                  <span>จำนวนสมาชิกในแต่ละช่วง (3 → 5 → 6 คน)</span>
                </h3>
                <div className="space-y-2">
                  {groupSizeProgression.map((item) => (
                    <div
                      key={item.period}
                      className="rounded-xl bg-[#F8FAFC] border border-[#0F1D36]/8 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                    >
                      <span className="text-xs font-bold text-[#0F1D36]">
                        {item.period}
                      </span>
                      <span className="text-sm text-[#334155]">{item.label}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="space-y-6">
              {/* General Survival Tips */}
              <section className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#0F1D36] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#9B1D30]" />
                  <span>ข้อควรรู้สำคัญสำหรับทริปเซี่ยงไฮ้</span>
                </h3>
                <ul className="space-y-2">
                  {generalTips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-[#FAFBFD] border border-[#0F1D36]/10 px-4 py-3 text-sm text-[#1E293B] leading-relaxed"
                    >
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Interactive Souvenir Checklist */}
              <section className="space-y-3 pt-2 border-t border-[#0F1D36]/10">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0F1D36] flex items-center gap-2">
                    <Gift className="w-4 h-4 text-[#C59B48]" />
                    <span>เช็กลิสต์ของฝากห้ามพลาด</span>
                  </h3>
                  <span className="text-xs font-semibold text-[#64748B] font-mono-num">
                    ซื้อแล้ว {completedSouvenirs}/{souvenirs.length} รายการ
                  </span>
                </div>

                <div className="space-y-2">
                  {souvenirs.map((item) => {
                    const checked = Boolean(checkedSouvenirs[item.id]);
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-3.5 transition-colors flex items-start gap-3 ${
                          checked
                            ? 'bg-[#F8FAFC] border-[#0F1D36]/10 opacity-75'
                            : 'bg-white border-[#0F1D36]/12'
                        }`}
                      >
                        <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleSouvenir(item.id)}
                            className="mt-1 w-4.5 h-4.5 rounded accent-[#9B1D30] cursor-pointer shrink-0"
                          />
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-semibold ${
                                checked
                                  ? 'line-through text-[#64748B]'
                                  : 'text-[#0F1D36]'
                              }`}
                            >
                              {item.name}
                            </div>
                            <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                              {item.description}
                            </p>
                            <div className="text-[11px] font-medium text-[#64748B] mt-1">
                              {item.dayHint}
                            </div>
                          </div>
                        </label>

                        {item.placeId && (
                          <button
                            type="button"
                            onClick={() => {
                              onFocusPlaceOnMap(item.placeId!);
                              onClose();
                            }}
                            aria-label={`ดูตำแหน่ง ${item.name} บนแผนที่`}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#0F1D36]/12 hover:bg-[#F1F5F9] text-xs font-medium text-[#0F1D36] flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#9B1D30]" />
                            <span>แผนที่</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
