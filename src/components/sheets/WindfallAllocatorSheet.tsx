import { useState } from 'react';
import { rebalanceWindfall, type WindfallSplitPct } from '../../lib/finance';
import { formatVND, formatVNDNumber, parseVNDInput } from '../../lib/format';
import type { ScienceId } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';
import { StackedBar } from '../ui/StackedBar';

interface WindfallAllocatorSheetProps {
  open: boolean;
  onClose: () => void;
  defaultBonusAmount: number;
  onApply: (input: {
    totalAmount: number;
    investAmount: number;
    reserveAmount: number;
    note: string;
  }) => void;
  onOpenScience: (id: ScienceId) => void;
}

const PRESET_AMOUNTS = [
  { label: '5 tr', value: 5_000_000 },
  { label: '10 tr', value: 10_000_000 },
  { label: '15 tr', value: 15_000_000 },
];

function WindfallInner({
  defaultBonusAmount,
  onApply,
  onOpenScience,
  onClose,
}: Omit<WindfallAllocatorSheetProps, 'open'>) {
  const [amount, setAmount] = useState(defaultBonusAmount || 15_000_000);
  const [note, setNote] = useState('Thưởng tháng 13 / dự án');
  const [split, setSplit] = useState<WindfallSplitPct>({
    investPct: 50,
    reservePct: 30,
    wantsPct: 20,
  });

  const investAmount = Math.round((amount * split.investPct) / 100);
  const reserveAmount = Math.round((amount * split.reservePct) / 100);
  const wantsAmount = Math.max(0, amount - investAmount - reserveAmount);
  const savedTotal = investAmount + reserveAmount;

  return (
    <div className="space-y-4 pb-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12.5px] text-[#646970]">
          Phân bổ trước khi tiền hoà chung vào số dư chi tiêu.
        </p>
        <ScienceBadge scienceId="save_more_tomorrow" onSelect={onOpenScience} compact />
      </div>

      <div>
        <label htmlFor="wf-amount" className="block text-[12px] font-medium text-[#646970]">
          Số tiền thưởng / thu nhập đột xuất
        </label>
        <div className="mt-1.5 flex items-center rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
          <input
            id="wf-amount"
            type="text"
            inputMode="numeric"
            value={amount > 0 ? formatVNDNumber(amount) : ''}
            onChange={(e) => setAmount(parseVNDInput(e.target.value))}
            className="tabular-nums h-11 w-full bg-transparent text-[20px] font-semibold text-[#111315] focus:outline-none"
          />
          <span className="ml-2 text-[16px] text-[#646970]">₫</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setAmount(p.value)}
              className={`ios-press tabular-nums h-9 rounded-[9px] border text-[12.5px] font-medium ${
                amount === p.value
                  ? 'border-[#111315] bg-[#111315] text-white'
                  : 'border-[rgba(17,19,21,0.09)] bg-white text-[#111315]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <StackedBar
        height={10}
        ariaLabel="Phân bổ tiền thưởng"
        segments={[
          { key: 'invest', label: 'Tích luỹ dài hạn', value: split.investPct, color: '#0F766E' },
          { key: 'reserve', label: 'Quỹ khẩn cấp / Kỹ năng', value: split.reservePct, color: '#334155' },
          { key: 'wants', label: 'Hưởng thụ', value: split.wantsPct, color: '#B45309' },
        ]}
      />

      <div className="space-y-1">
        {[
          {
            key: 'investPct' as const,
            label: 'Tích luỹ / Đầu tư dài hạn',
            pct: split.investPct,
            value: investAmount,
            color: '#0F766E',
          },
          {
            key: 'reservePct' as const,
            label: 'Quỹ khẩn cấp hoặc Kỹ năng',
            pct: split.reservePct,
            value: reserveAmount,
            color: '#334155',
          },
          {
            key: 'wantsPct' as const,
            label: 'Hưởng thụ không tội lỗi',
            pct: split.wantsPct,
            value: wantsAmount,
            color: '#B45309',
          },
        ].map((row) => (
          <div key={row.key}>
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="font-medium text-[#111315]">{row.label}</span>
              <span className="tabular-nums font-semibold text-[#111315]">
                {formatVND(row.value)}{' '}
                <span className="text-[11.5px] font-medium text-[#646970]">({row.pct}%)</span>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={row.pct}
              onChange={(e) => setSplit((prev) => rebalanceWindfall(row.key, Number(e.target.value), prev))}
              aria-label={row.label}
              className="ios-slider -mb-1"
              style={{ ['--slider-accent' as string]: row.color }}
            />
          </div>
        ))}
      </div>

      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Ghi chú khoản thưởng..."
        className="h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] focus:border-[#0F766E] focus:bg-white focus:outline-none"
      />

      <button
        type="button"
        disabled={savedTotal <= 0}
        onClick={() => {
          onApply({
            totalAmount: amount,
            investAmount,
            reserveAmount,
            note: `${note.trim() || 'Thưởng đột xuất'} (${split.investPct}/${split.reservePct}/${split.wantsPct})`,
          });
          onClose();
        }}
        className="ios-press h-12 w-full rounded-[12px] bg-[#0F766E] text-[14.5px] font-medium text-white tabular-nums disabled:opacity-50"
      >
        Ghi nhận {formatVND(savedTotal)} vào Tích luỹ
      </button>
    </div>
  );
}

export function WindfallAllocatorSheet(props: WindfallAllocatorSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Phân bổ thưởng đột xuất"
      subtitle="Quy tắc 50 / 30 / 20 giữ lại phần thưởng"
    >
      {props.open && <WindfallInner {...props} />}
    </BottomSheet>
  );
}
