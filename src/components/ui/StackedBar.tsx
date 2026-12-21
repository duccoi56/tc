export interface StackedBarSegment {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface StackedBarProps {
  segments: StackedBarSegment[];
  height?: number;
  ariaLabel: string;
}

export function StackedBar({ segments, height = 10, ariaLabel }: StackedBarProps) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  if (total <= 0) {
    return (
      <div
        className="w-full overflow-hidden rounded-full bg-[#ECECE8]"
        style={{ height }}
        role="img"
        aria-label={ariaLabel}
      />
    );
  }

  return (
    <div
      className="flex w-full overflow-hidden rounded-full bg-[#ECECE8]"
      style={{ height }}
      role="img"
      aria-label={ariaLabel}
    >
      {segments.map((seg, idx) => {
        const pct = (Math.max(0, seg.value) / total) * 100;
        if (pct <= 0) return null;
        return (
          <div
            key={seg.key}
            title={`${seg.label}: ${Math.round(pct)}%`}
            className="h-full transition-[width] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{
              width: `${pct}%`,
              backgroundColor: seg.color,
              borderRight:
                idx < segments.length - 1 ? '1.5px solid #FFFFFF' : undefined,
            }}
          />
        );
      })}
    </div>
  );
}
