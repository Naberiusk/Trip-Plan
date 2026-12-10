import { useRef, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export type SheetSnap = 'peek' | 'half' | 'full';

interface MobileBottomSheetProps {
  snap: SheetSnap;
  onChangeSnap: (snap: SheetSnap) => void;
  peekTitle: string;
  peekSubtitle: string;
  peekAccentColor?: string;
  children: ReactNode;
}

const SNAP_HEIGHT_CLASS: Record<SheetSnap, string> = {
  peek: 'h-[112px]',
  half: 'h-[52vh]',
  full: 'h-[82vh]',
};

export function MobileBottomSheet({
  snap,
  onChangeSnap,
  peekTitle,
  peekSubtitle,
  peekAccentColor = '#9B1D30',
  children,
}: MobileBottomSheetProps) {
  const touchStartYRef = useRef<number | null>(null);

  const cycleSnap = () => {
    if (snap === 'peek') onChangeSnap('half');
    else if (snap === 'half') onChangeSnap('full');
    else onChangeSnap('peek');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const delta = touchStartYRef.current - endY;
    touchStartYRef.current = null;

    if (Math.abs(delta) < 30) return;
    if (delta > 0) {
      if (snap === 'peek') onChangeSnap('half');
      else if (snap === 'half') onChangeSnap('full');
    } else {
      if (snap === 'full') onChangeSnap('half');
      else if (snap === 'half') onChangeSnap('peek');
    }
  };

  return (
    <div
      data-testid="mobile-bottom-sheet"
      data-snap={snap}
      className={`lg:hidden fixed inset-x-0 bottom-0 z-[500] flex flex-col bg-white/98 backdrop-blur-md rounded-t-3xl shadow-[0_-10px_32px_rgba(15,29,54,0.18)] border-t border-[#0F1D36]/12 transition-[height] duration-200 ease-out ${SNAP_HEIGHT_CLASS[snap]}`}
    >
      {/* Drag Handle & Peek Summary Header */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="shrink-0 pt-2 pb-2.5 px-4 border-b border-[#0F1D36]/8 select-none"
      >
        <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] mx-auto mb-2" />
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={cycleSnap}
            className="min-w-0 flex-1 text-left flex items-center gap-2.5 cursor-pointer"
          >
            <span
              className="w-2.5 h-8 rounded-full shrink-0"
              style={{ backgroundColor: peekAccentColor }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0F1D36] truncate">
                {peekTitle}
              </div>
              <div className="text-xs text-[#64748B] truncate">{peekSubtitle}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={cycleSnap}
            aria-label={snap === 'full' ? 'ย่อแถบด้านล่าง' : 'ขยายแถบด้านล่าง'}
            className="min-h-[40px] px-3 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-xs font-semibold text-[#0F1D36] flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
          >
            {snap === 'full' ? (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>ย่อ</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>{snap === 'peek' ? 'เปิดแผน' : 'เต็มจอ'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Scrollable Sheet Content */}
      <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
