import { SCIENCE_STUDIES } from '../../data/science';
import type { ScienceId } from '../../types/finance';
import { BottomSheet } from './BottomSheet';

interface ScienceDetailSheetProps {
  scienceId: ScienceId | null;
  onClose: () => void;
}

export function ScienceDetailSheet({ scienceId, onClose }: ScienceDetailSheetProps) {
  const study = scienceId ? SCIENCE_STUDIES[scienceId] : null;

  return (
    <BottomSheet
      open={Boolean(study)}
      onClose={onClose}
      title={study?.title ?? ''}
      subtitle={study ? `${study.authors} (${study.year})` : undefined}
    >
      {study && (
        <div className="space-y-4 pb-2">
          <div className="rounded-[12px] bg-[#F6F6F4] px-3.5 py-2.5 text-[12px] text-[#646970]">
            <span className="font-medium text-[#111315]">Nguồn công bố:</span> {study.journal},{' '}
            {study.year}.
          </div>

          <section>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#646970]">
              Cơ chế tâm lý
            </h3>
            <p className="mt-1.5 text-[14px] leading-[22px] text-[#111315]">{study.mechanism}</p>
          </section>

          <section className="border-t border-[rgba(17,19,21,0.08)] pt-3.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#646970]">
              Kết quả chính từ nghiên cứu
            </h3>
            <p className="mt-1.5 text-[14px] leading-[22px] text-[#111315]">{study.keyFinding}</p>
          </section>

          <section className="border-t border-[rgba(17,19,21,0.08)] pt-3.5">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#0F766E]">
              Ứng dụng tại Việt Nam
            </h3>
            <p className="mt-1.5 text-[14px] leading-[22px] text-[#111315]">
              {study.vietnamApplication}
            </p>
          </section>

          <button
            type="button"
            onClick={onClose}
            className="ios-press mt-2 h-11 w-full rounded-[12px] bg-[#111315] text-[14px] font-medium text-white"
          >
            Đã hiểu
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
