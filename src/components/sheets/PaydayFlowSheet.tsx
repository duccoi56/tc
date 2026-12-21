import { useState } from 'react';
import { Check } from 'lucide-react';
import { calculateMonthlyBuckets, calculateSinkingFundMonthly } from '../../lib/finance';
import { formatVND } from '../../lib/format';
import type { BudgetConfig, ScienceId, SinkingFund, UserProfile } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';

interface PaydayFlowSheetProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  budget: BudgetConfig;
  sinkingFunds: SinkingFund[];
  monthKey: string;
  alreadyCompleted: boolean;
  now: Date;
  onComplete: (monthKey: string, logSavingsAmount: number) => void;
  onOpenScience: (id: ScienceId) => void;
}

function PaydayFlowInner({
  profile,
  budget,
  sinkingFunds,
  monthKey,
  alreadyCompleted,
  now,
  onComplete,
  onOpenScience,
  onClose,
}: Omit<PaydayFlowSheetProps, 'open'>) {
  const buckets = calculateMonthlyBuckets(profile.monthlyIncome, budget);
  const sinkingTotal = sinkingFunds.reduce(
    (sum, f) => sum + calculateSinkingFundMonthly(f, now).monthlyNeeded,
    0
  );

  const steps = [
    {
      id: 'save',
      title: '1. Trích Tích luỹ trước tiên (Pay Yourself First)',
      detail: `Chuyển ngay ${formatVND(buckets.savings)} sang tài khoản tích luỹ / đầu tư trước khi chi tiêu.`,
      amount: buckets.savings,
    },
    {
      id: 'needs',
      title: '2. Tách ngăn Thiết yếu',
      detail: `Giữ riêng ${formatVND(buckets.needs)} cho tiền nhà, ăn uống, đi lại và hoá đơn tháng này.`,
      amount: buckets.needs,
    },
    {
      id: 'sinking',
      title: '3. Ghi nhớ Quỹ không đều',
      detail: `Nên dành ~${formatVND(sinkingTotal)}/tháng cho Tết, bảo dưỡng xe, khám sức khoẻ và thiết bị.`,
      amount: sinkingTotal,
    },
    {
      id: 'wants',
      title: '4. Hưởng thụ không tội lỗi',
      detail: `Phần còn lại ${formatVND(buckets.wants)} dùng thoải mái cho trải nghiệm và sở thích cá nhân.`,
      amount: buckets.wants,
    },
  ];

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({
    save: false,
    needs: false,
    sinking: false,
    wants: false,
  });

  const toggle = (id: string) =>
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const [year, month] = monthKey.split('-');

  return (
    <div className="space-y-4 pb-2">
      <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F6F6F4] px-3.5 py-2.5">
        <span className="text-[12.5px] font-medium text-[#111315]">
          Kỳ lương {month}/{year} · {formatVND(profile.monthlyIncome)}
        </span>
        <ScienceBadge scienceId="save_more_tomorrow" onSelect={onOpenScience} compact />
      </div>

      {alreadyCompleted && (
        <div className="rounded-[10px] border border-[rgba(15,118,110,0.22)] bg-[rgba(15,118,110,0.07)] px-3 py-2 text-[12.5px] text-[#0F766E]">
          Bạn đã hoàn thành quy trình ngày lương cho tháng {month}/{year}. Vẫn có thể chạy lại nếu nhận lương bổ sung.
        </div>
      )}

      <div className="divide-y divide-[rgba(17,19,21,0.07)] rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-white">
        {steps.map((s) => {
          const checked = Boolean(checkedIds[s.id]);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggle(s.id)}
              className="ios-press flex w-full items-start gap-2.5 px-3 py-3 text-left"
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                  checked
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[rgba(17,19,21,0.22)] bg-white text-transparent'
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[13.5px] font-semibold ${
                    checked ? 'text-[#646970] line-through' : 'text-[#111315]'
                  }`}
                >
                  {s.title}
                </span>
                <span className="mt-0.5 block text-[12px] leading-[17px] text-[#646970]">
                  {s.detail}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            onComplete(monthKey, buckets.savings);
            onClose();
          }}
          className="ios-press h-12 w-full rounded-[12px] bg-[#0F766E] text-[14.5px] font-medium text-white tabular-nums"
        >
          Hoàn tất & ghi tích luỹ {formatVND(buckets.savings)}
        </button>
        <button
          type="button"
          onClick={() => {
            onComplete(monthKey, 0);
            onClose();
          }}
          className="ios-press h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-white text-[13.5px] font-medium text-[#111315]"
        >
          Chỉ đánh dấu đã hoàn thành
        </button>
      </div>
    </div>
  );
}

export function PaydayFlowSheet(props: PaydayFlowSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Quy trình ngày nhận lương (60 giây)"
      subtitle="Thứ tự hành động theo Pay Yourself First"
    >
      {props.open && <PaydayFlowInner {...props} />}
    </BottomSheet>
  );
}
