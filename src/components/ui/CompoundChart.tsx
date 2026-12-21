import { useRef, useState } from 'react';
import type { SimulationPoint } from '../../lib/finance';
import { formatVND, formatVNDCompact } from '../../lib/format';

interface CompoundChartProps {
  points: SimulationPoint[];
  fixedRateLabel: string;
  dcaRateLabel: string;
}

export function CompoundChart({ points, fixedRateLabel, dcaRateLabel }: CompoundChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (points.length < 2) return null;

  const width = 368;
  const height = 196;
  const padLeft = 48;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = Math.max(
    ...points.map((p) => Math.max(p.dcaValue, p.fixedValue)),
    1
  );
  const yMax = rawMax * 1.1;

  const xForIndex = (idx: number) => padLeft + (idx / (points.length - 1)) * plotW;
  const yForValue = (val: number) => padTop + plotH - (Math.max(0, val) / yMax) * plotH;

  const dcaPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForIndex(idx).toFixed(1)} ${yForValue(p.dcaValue).toFixed(1)}`)
    .join(' ');

  const dcaAreaPath = `${dcaPath} L ${xForIndex(points.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${padLeft.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const fixedPath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForIndex(idx).toFixed(1)} ${yForValue(p.fixedValue).toFixed(1)}`)
    .join(' ');

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    value: yMax * ratio,
    y: padTop + plotH - ratio * plotH,
  }));

  const maxYear = points[points.length - 1].year;
  const xTickIndices =
    points.length <= 5
      ? points.map((_, idx) => idx)
      : [0, Math.round((points.length - 1) / 2), points.length - 1];

  const handlePointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * width;
    const clamped = Math.max(padLeft, Math.min(padLeft + plotW, relX));
    const idx = Math.round(((clamped - padLeft) / plotW) * (points.length - 1));
    setActiveIndex(Math.max(0, Math.min(points.length - 1, idx)));
  };

  const displayPoint = activeIndex !== null ? points[activeIndex] : points[points.length - 1];
  const displayIdx = activeIndex !== null ? activeIndex : points.length - 1;
  const delta = displayPoint.dcaValue - displayPoint.fixedValue;

  return (
    <div>
      {/* Inline Top Readout — never hidden under the user's finger */}
      <div className="mb-2.5 flex items-baseline justify-between gap-2 rounded-[10px] bg-[#F6F6F4] px-3 py-2 text-[12px]">
        <div className="min-w-0">
          <span className="font-semibold text-[#111315] tabular-nums">
            {activeIndex === null ? `Năm ${maxYear}` : `Năm ${displayPoint.year}`}
          </span>
          <span className="mx-1.5 text-[#C0C3C7]">·</span>
          <span className="text-[#0F766E] font-medium tabular-nums">
            {formatVNDCompact(displayPoint.dcaValue)}
          </span>
          <span className="mx-1.5 text-[#C0C3C7]">vs</span>
          <span className="text-[#646970] font-medium tabular-nums">
            {formatVNDCompact(displayPoint.fixedValue)}
          </span>
        </div>
        <span className="shrink-0 font-semibold text-[#0F766E] tabular-nums">
          +{formatVNDCompact(Math.max(0, delta))}
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={(e) => handlePointer(e.clientX)}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === 'mouse') {
            handlePointer(e.clientX);
          }
        }}
        onPointerLeave={() => setActiveIndex(null)}
        role="img"
        aria-label={`Biểu đồ so sánh tài sản sau ${maxYear} năm: DCA và Save More Tomorrow đạt ${formatVND(displayPoint.dcaValue)} so với tiết kiệm cố định ${formatVND(displayPoint.fixedValue)}`}
      >
        <defs>
          <linearGradient id="vungDcaArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F766E" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#0F766E" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal hairline grid */}
        {yTicks.map((t, i) => (
          <g key={i}>
            <line
              x1={padLeft}
              y1={t.y}
              x2={padLeft + plotW}
              y2={t.y}
              stroke="rgba(17,19,21,0.07)"
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={t.y + 4}
              textAnchor="end"
              fill="#646970"
              fontSize="10.5"
              className="tabular-nums"
            >
              {formatVNDCompact(t.value)}
            </text>
          </g>
        ))}

        {/* Area fill for DCA + Save More Tomorrow */}
        <path d={dcaAreaPath} fill="url(#vungDcaArea)" />

        {/* Fixed savings dashed line */}
        <path
          d={fixedPath}
          fill="none"
          stroke="#64748B"
          strokeWidth="1.75"
          strokeDasharray="4 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* DCA + Save More Tomorrow solid line */}
        <path
          d={dcaPath}
          fill="none"
          stroke="#0F766E"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Active hairline scrubber & dots */}
        <line
          x1={xForIndex(displayIdx)}
          y1={padTop}
          x2={xForIndex(displayIdx)}
          y2={padTop + plotH}
          stroke={activeIndex !== null ? 'rgba(17,19,21,0.2)' : 'rgba(17,19,21,0.08)'}
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        <circle
          cx={xForIndex(displayIdx)}
          cy={yForValue(displayPoint.fixedValue)}
          r="3.5"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="1.75"
        />
        <circle
          cx={xForIndex(displayIdx)}
          cy={yForValue(displayPoint.dcaValue)}
          r="4.5"
          fill="#0F766E"
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* X axis ticks */}
        {xTickIndices.map((idx) => (
          <text
            key={idx}
            x={xForIndex(idx)}
            y={height - 8}
            textAnchor={idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'}
            fill="#646970"
            fontSize="10.5"
            className="tabular-nums"
          >
            {points[idx].year === 0 ? 'Nay' : `Năm ${points[idx].year}`}
          </text>
        ))}
      </svg>

      {/* Minimal Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#646970]">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-[2.5px] w-4 rounded-full bg-[#0F766E]" />
          <span>DCA + Save More Tomorrow ({dcaRateLabel})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-0 w-4 border-t-[1.75px] border-dashed border-[#64748B]" />
          <span>Tiết kiệm cố định ({fixedRateLabel})</span>
        </div>
      </div>
    </div>
  );
}
