import { BookOpen } from 'lucide-react';
import { SCIENCE_STUDIES } from '../../data/science';
import type { ScienceId } from '../../types/finance';

interface ScienceBadgeProps {
  scienceId: ScienceId;
  onSelect: (id: ScienceId) => void;
  compact?: boolean;
}

export function ScienceBadge({ scienceId, onSelect, compact = false }: ScienceBadgeProps) {
  const study = SCIENCE_STUDIES[scienceId];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(scienceId);
      }}
      className={`ios-press inline-flex items-center gap-1.5 rounded-full border border-[rgba(17,19,21,0.09)] bg-[#F6F6F4] text-[#646970] hover:border-[rgba(17,19,21,0.18)] hover:text-[#111315] ${
        compact ? 'px-2.5 py-1 text-[11px] leading-none' : 'min-h-[30px] px-2.5 py-1 text-[12px] leading-none'
      }`}
    >
      <BookOpen className="h-3 w-3 shrink-0" strokeWidth={1.5} />
      <span className="truncate font-medium">{study.shortLabel}</span>
    </button>
  );
}
