import { useState } from 'react';
import { Check } from 'lucide-react';
import type { ScenarioChecklist } from '../../data/science';
import type { ScienceId } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';

interface ScenarioChecklistSheetProps {
  scenario: ScenarioChecklist | null;
  onClose: () => void;
  onOpenScience: (id: ScienceId) => void;
}

function ScenarioChecklistInner({
  scenario,
  onOpenScience,
  onClose,
}: {
  scenario: ScenarioChecklist;
  onOpenScience: (id: ScienceId) => void;
  onClose: () => void;
}) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const checkedCount = scenario.questions.filter((_, idx) => Boolean(checked[idx])).length;
  const allChecked = checkedCount === scenario.questions.length;

  return (
    <div className="space-y-4 pb-2">
      <p className="text-[13.5px] leading-[20px] text-[#646970]">{scenario.summary}</p>

      <div className="flex flex-wrap gap-1.5">
        {scenario.scienceIds.map((id) => (
          <ScienceBadge key={id} scienceId={id} onSelect={onOpenScience} compact />
        ))}
      </div>

      {/* Optional comparison table (e.g., Savings / Open-end fund / ETF) */}
      {scenario.comparison && (
        <div className="overflow-hidden rounded-[12px] border border-[rgba(17,19,21,0.08)]">
          <div className="grid grid-cols-3 bg-[#F6F6F4] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.03em] text-[#646970]">
            <span>Kênh</span>
            <span>Thanh khoản</span>
            <span>Thời hạn</span>
          </div>
          <div className="divide-y divide-[rgba(17,19,21,0.07)] bg-white">
            {scenario.comparison.map((row) => (
              <div key={row.label} className="px-3 py-2.5 text-[12px]">
                <div className="grid grid-cols-3 gap-1.5 font-medium text-[#111315]">
                  <span className="font-semibold">{row.label}</span>
                  <span className="text-[#646970]">{row.liquidity}</span>
                  <span className="tabular-nums text-[#0F766E]">{row.horizon}</span>
                </div>
                <p className="mt-1 text-[11.5px] text-[#646970]">Vai trò: {row.role}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3-Question Decision Checklist */}
      <div>
        <div className="mb-2 flex items-center justify-between text-[12px]">
          <span className="font-semibold uppercase tracking-[0.04em] text-[#646970]">
            Checklist 3 câu hỏi
          </span>
          <span className="tabular-nums font-semibold text-[#0F766E]">
            {checkedCount}/{scenario.questions.length}
          </span>
        </div>

        <div className="divide-y divide-[rgba(17,19,21,0.07)] rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-white">
          {scenario.questions.map((q, idx) => {
            const isDone = Boolean(checked[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className="ios-press flex min-h-[52px] w-full items-start gap-2.5 px-3 py-3 text-left"
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                    isDone
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[rgba(17,19,21,0.22)] bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                <span
                  className={`text-[13.5px] leading-[19px] ${
                    isDone ? 'text-[#111315] font-medium' : 'text-[#111315]'
                  }`}
                >
                  {q}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Takeaway */}
      <div
        className={`rounded-[12px] px-3.5 py-3 text-[12.5px] leading-[19px] ${
          allChecked
            ? 'bg-[rgba(15,118,110,0.08)] text-[#0F766E]'
            : 'bg-[#F6F6F4] text-[#111315]'
        }`}
      >
        <p className="font-semibold">
          {allChecked ? 'Các tiêu chí kiểm tra đã rõ ràng.' : 'Nguyên tắc quyết định:'}
        </p>
        <p className="mt-1 text-[#111315]">{scenario.takeaway}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="ios-press h-11 w-full rounded-[12px] bg-[#111315] text-[14px] font-medium text-white"
      >
        Đã xem xong
      </button>
    </div>
  );
}

export function ScenarioChecklistSheet({
  scenario,
  onClose,
  onOpenScience,
}: ScenarioChecklistSheetProps) {
  return (
    <BottomSheet
      open={Boolean(scenario)}
      onClose={onClose}
      title={scenario?.title ?? ''}
      subtitle={scenario ? `Tình huống thực chiến · ${scenario.shortTag}` : undefined}
    >
      {scenario && (
        <ScenarioChecklistInner
          scenario={scenario}
          onOpenScience={onOpenScience}
          onClose={onClose}
        />
      )}
    </BottomSheet>
  );
}
