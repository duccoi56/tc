import { useState } from 'react';
import { calculateSmallHabitCost, type HabitFrequency } from '../../lib/finance';
import {
  formatVND,
  formatVNDNumber,
  formatWorkHours,
  parseVNDInput,
} from '../../lib/format';
import type { ScienceId, UserProfile } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';

interface SmallHabitSheetProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onOpenScience: (id: ScienceId) => void;
}

const PRESETS: Array<{ label: string; amount: number; frequency: HabitFrequency }> = [
  { label: '55k / ngày', amount: 55_000, frequency: 'daily' },
  { label: '350k / tuần', amount: 350_000, frequency: 'weekly' },
  { label: '500k / tháng', amount: 500_000, frequency: 'monthly' },
];

const FREQ_OPTIONS: Array<{ key: HabitFrequency; label: string }> = [
  { key: 'daily', label: 'Mỗi ngày' },
  { key: 'weekly', label: 'Mỗi tuần' },
  { key: 'monthly', label: 'Mỗi tháng' },
];

function SmallHabitInner({
  profile,
  onOpenScience,
  onClose,
}: Omit<SmallHabitSheetProps, 'open'>) {
  const [amount, setAmount] = useState(55_000);
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');

  const result = calculateSmallHabitCost(
    amount,
    frequency,
    profile.monthlyIncome,
    profile.workHoursPerMonth
  );

  return (
    <div className="space-y-4 pb-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12.5px] leading-[18px] text-[#646970]">
          Quy đổi khách quan một khoản chi lặp lại để tự quyết định có xứng đáng hay không.
        </p>
        <ScienceBadge scienceId="future_self_continuity" onSelect={onOpenScience} compact />
      </div>

      {/* Presets */}
      <div className="grid grid-cols-3 gap-2">
        {PRESETS.map((p) => {
          const active = amount === p.amount && frequency === p.frequency;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setAmount(p.amount);
                setFrequency(p.frequency);
              }}
              className={`ios-press tabular-nums h-10 rounded-[10px] border text-[12px] font-medium ${
                active
                  ? 'border-[#111315] bg-[#111315] text-white'
                  : 'border-[rgba(17,19,21,0.09)] bg-white text-[#111315]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Amount Input */}
      <div>
        <label htmlFor="sh-amount" className="block text-[12px] font-medium text-[#646970]">
          Số tiền mỗi lần (VNĐ)
        </label>
        <div className="mt-1.5 flex items-center rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
          <input
            id="sh-amount"
            type="text"
            inputMode="numeric"
            value={amount > 0 ? formatVNDNumber(amount) : ''}
            onChange={(e) => setAmount(parseVNDInput(e.target.value))}
            className="tabular-nums h-11 w-full bg-transparent text-[20px] font-semibold text-[#111315] focus:outline-none"
          />
          <span className="ml-2 text-[16px] text-[#646970]">₫</span>
        </div>
      </div>

      {/* Frequency */}
      <div className="grid grid-cols-3 rounded-[11px] bg-[#F0F0EC] p-1">
        {FREQ_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setFrequency(opt.key)}
            className={`ios-press h-10 rounded-[8px] text-[13px] font-medium ${
              frequency === opt.key
                ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
                : 'text-[#646970]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Objective Output */}
      <div className="rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-[#F6F6F4] p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12.5px] text-[#646970]">Tổng chi phí 1 năm</span>
          <span className="tabular-nums whitespace-nowrap text-[18px] font-semibold text-[#111315]">
            {formatVND(result.annualCost)}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-t border-[rgba(17,19,21,0.07)] pt-2.5">
          <span className="text-[12.5px] text-[#646970]">Tương đương mỗi tháng</span>
          <span className="tabular-nums whitespace-nowrap text-[14.5px] font-semibold text-[#111315]">
            {formatVND(result.monthlyEquivalent)}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-t border-[rgba(17,19,21,0.07)] pt-2.5">
          <span className="text-[12.5px] text-[#646970]">Thời gian làm việc / năm</span>
          <span className="tabular-nums whitespace-nowrap text-[14.5px] font-semibold text-[#111315]">
            {formatWorkHours(result.annualWorkHours)}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-t border-[rgba(17,19,21,0.07)] pt-2.5">
          <span className="text-[12.5px] font-medium text-[#111315]">
            Nếu đầu tư 10 năm (8%/năm)
          </span>
          <span className="tabular-nums whitespace-nowrap text-[19px] font-semibold text-[#0F766E]">
            {formatVND(result.future10y)}
          </span>
        </div>
      </div>

      <p className="text-[12px] leading-[18px] text-[#646970]">
        Khoản chi nhỏ vẫn hoàn toàn ổn nếu nó mang lại sức khoẻ, năng lượng hoặc niềm vui thật sự trong ngân sách Hưởng thụ của bạn.
      </p>

      <button
        type="button"
        onClick={onClose}
        className="ios-press h-11 w-full rounded-[12px] bg-[#111315] text-[14px] font-medium text-white"
      >
        Đóng
      </button>
    </div>
  );
}

export function SmallHabitSheet(props: SmallHabitSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Quy đổi thói quen chi nhỏ"
      subtitle="Góc nhìn 1 năm và lãi kép 10 năm"
    >
      {props.open && <SmallHabitInner {...props} />}
    </BottomSheet>
  );
}
