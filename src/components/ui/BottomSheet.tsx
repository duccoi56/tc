import { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, subtitle, children }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="backdrop-enter fixed inset-0 bg-black/28"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="sheet-enter relative z-10 flex max-h-[88dvh] w-full max-w-[440px] flex-col rounded-t-[24px] bg-white border-t border-x border-[rgba(17,19,21,0.08)]"
        style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="h-[4px] w-9 rounded-full bg-[#D8DADD]" aria-hidden="true" />
        </div>
        <div className="flex items-start justify-between gap-3 px-5 pt-2 pb-3 border-b border-[rgba(17,19,21,0.08)]">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold leading-6 tracking-[-0.015em] text-[#111315]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[13px] leading-[18px] text-[#646970]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="ios-press -mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#646970] hover:bg-[#F0F0EC] hover:text-[#111315]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pt-4 pb-2">{children}</div>
      </div>
    </div>
  );
}
