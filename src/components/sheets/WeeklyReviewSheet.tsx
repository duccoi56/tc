import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { calculateWeeklySummary } from '../../lib/finance';
import { formatDateShort, formatVND } from '../../lib/format';
import type { ScienceId, Transaction, WeeklyReviewEntry } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';

interface WeeklyReviewSheetProps {
  open: boolean;
  onClose: () => void;
  transactions: Transaction[];
  monthlySpendable: number;
  weeklyReviews: WeeklyReviewEntry[];
  now: Date;
  onSaveReview: (entry: Omit<WeeklyReviewEntry, 'id' | 'createdAt'>) => void;
  onOpenScience: (id: ScienceId) => void;
}

const ADJUSTMENT_PRESETS = [
  'Nấu ăn tại nhà thêm 2 bữa tuần tới',
  'Đưa mọi khoản hưởng thụ > 500k vào Hộp chờ 48h',
  'Tắt thông báo app mua sắm sau 21h',
  'Giữ nguyên nhịp chi tiêu ổn định như tuần này',
];

function WeeklyReviewForm({
  transactions,
  monthlySpendable,
  weeklyReviews,
  now,
  onSaveReview,
  onOpenScience,
  onClose,
}: Omit<WeeklyReviewSheetProps, 'open'>) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [worthId, setWorthId] = useState<string>('');
  const [worthCustom, setWorthCustom] = useState('');
  const [skipId, setSkipId] = useState<string>('');
  const [skipCustom, setSkipCustom] = useState('');
  const [adjustment, setAdjustment] = useState(ADJUSTMENT_PRESETS[0]);

  const summary = useMemo(
    () => calculateWeeklySummary(transactions, monthlySpendable, now),
    [transactions, monthlySpendable, now]
  );

  const worthCount = useMemo(
    () => weeklyReviews.filter((r) => Boolean(r.worthLabel)).length,
    [weeklyReviews]
  );

  const handleSave = () => {
    const worthTx = summary.recentWants.find((tx) => tx.id === worthId);
    const skipTx = summary.recentWants.find((tx) => tx.id === skipId);
    onSaveReview({
      weekLabel: summary.weekLabel,
      worthTxId: worthTx?.id,
      worthLabel: worthTx ? worthTx.note : worthCustom.trim() || undefined,
      skipTxId: skipTx?.id,
      skipLabel: skipTx ? skipTx.note : skipCustom.trim() || undefined,
      adjustment: adjustment.trim() || ADJUSTMENT_PRESETS[3],
    });
    onClose();
  };

  return (
    <div className="space-y-4 pb-2">
      {/* Stepper */}
      <div className="grid grid-cols-3 gap-1.5 rounded-[11px] bg-[#F0F0EC] p-1">
        {[
          { k: 1 as const, label: '1. Nhịp tuần' },
          { k: 2 as const, label: '2. Hạnh phúc' },
          { k: 3 as const, label: '3. Điều chỉnh' },
        ].map((item) => (
          <button
            key={item.k}
            type="button"
            onClick={() => setStep(item.k)}
            className={`ios-press h-9 rounded-[8px] text-[12px] font-medium ${
              step === item.k
                ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
                : 'text-[#646970]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3.5">
          <div className="rounded-[12px] bg-[#F6F6F4] p-3.5 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#646970]">Nhịp ngân sách 7 ngày</span>
              <span className="tabular-nums font-semibold text-[#111315]">
                {formatVND(summary.weeklyBudgetPace)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#646970]">Đã chi Thiết yếu</span>
              <span className="tabular-nums font-medium text-[#111315]">
                {formatVND(summary.spentNeeds)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#646970]">Đã chi Hưởng thụ</span>
              <span className="tabular-nums font-medium text-[#B45309]">
                {formatVND(summary.spentWants)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#646970]">Tích luỹ ghi nhận</span>
              <span className="tabular-nums font-medium text-[#0F766E]">
                {formatVND(summary.loggedSavings)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[rgba(17,19,21,0.08)] pt-2">
              <span className="font-medium text-[#111315]">So với nhịp tuần</span>
              <span
                className={`tabular-nums font-semibold ${
                  summary.deltaVsPace < 0 ? 'text-[#B91C1C]' : 'text-[#0F766E]'
                }`}
              >
                {summary.deltaVsPace >= 0
                  ? `Dư ${formatVND(summary.deltaVsPace)}`
                  : `Vượt ${formatVND(Math.abs(summary.deltaVsPace))}`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="ios-press h-11 w-full rounded-[12px] bg-[#111315] text-[14px] font-medium text-white"
          >
            Tiếp: Kiểm toán Hạnh phúc bền vững
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12.5px] leading-[18px] text-[#646970]">
              Chọn khoản Hưởng thụ đáng tiền nhất và khoản dễ bỏ qua nhất.
            </p>
            <ScienceBadge scienceId="sustainable_happiness" onSelect={onOpenScience} compact />
          </div>

          {summary.recentWants.length > 0 ? (
            <>
              <div>
                <p className="text-[12px] font-semibold text-[#0F766E]">
                  Xứng đáng nhất (sức khoẻ, kỹ năng, trải nghiệm)
                </p>
                <div className="mt-1.5 space-y-1.5">
                  {summary.recentWants.slice(0, 4).map((tx) => {
                    const active = worthId === tx.id;
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setWorthId(active ? '' : tx.id)}
                        className={`ios-press flex min-h-[44px] w-full items-center justify-between rounded-[10px] border px-3 text-left text-[13px] ${
                          active
                            ? 'border-[#0F766E] bg-[rgba(15,118,110,0.07)] text-[#111315]'
                            : 'border-[rgba(17,19,21,0.08)] bg-white text-[#111315]'
                        }`}
                      >
                        <span className="truncate pr-2 font-medium">{tx.note}</span>
                        <span className="tabular-nums shrink-0 text-[12px] text-[#646970]">
                          {formatVND(tx.amount)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-[#B45309]">
                  Dễ bỏ qua nhất (ít giá trị lưu lại)
                </p>
                <div className="mt-1.5 space-y-1.5">
                  {summary.recentWants.slice(0, 4).map((tx) => {
                    const active = skipId === tx.id;
                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setSkipId(active ? '' : tx.id)}
                        className={`ios-press flex min-h-[44px] w-full items-center justify-between rounded-[10px] border px-3 text-left text-[13px] ${
                          active
                            ? 'border-[#B45309] bg-[rgba(180,83,9,0.07)] text-[#111315]'
                            : 'border-[rgba(17,19,21,0.08)] bg-white text-[#111315]'
                        }`}
                      >
                        <span className="truncate pr-2 font-medium">{tx.note}</span>
                        <span className="tabular-nums shrink-0 text-[12px] text-[#646970]">
                          {formatVND(tx.amount)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-2.5">
              <input
                type="text"
                placeholder="Khoản chi xứng đáng nhất tuần qua..."
                value={worthCustom}
                onChange={(e) => setWorthCustom(e.target.value)}
                className="h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                placeholder="Khoản chi có thể bỏ qua lần tới..."
                value={skipCustom}
                onChange={(e) => setSkipCustom(e.target.value)}
                className="h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {summary.usingExtendedWindow && (
            <p className="text-[11.5px] text-[#646970]">
              Đang hiển thị các khoản Hưởng thụ trong 14 ngày gần nhất do 7 ngày qua chưa có khoản mới.
            </p>
          )}

          <button
            type="button"
            onClick={() => setStep(3)}
            className="ios-press h-11 w-full rounded-[12px] bg-[#111315] text-[14px] font-medium text-white"
          >
            Tiếp: Chốt 1 điều chỉnh tuần mới
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3.5">
          <div>
            <label htmlFor="wr-adjust" className="block text-[12px] font-medium text-[#646970]">
              1 điều chỉnh nhỏ duy nhất cho tuần tới
            </label>
            <input
              id="wr-adjust"
              type="text"
              value={adjustment}
              onChange={(e) => setAdjustment(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ADJUSTMENT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAdjustment(preset)}
                  className="ios-press rounded-full border border-[rgba(17,19,21,0.08)] bg-white px-2.5 py-1.5 text-[11.5px] text-[#646970] hover:text-[#111315]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="ios-press h-12 w-full rounded-[12px] bg-[#0F766E] text-[14.5px] font-medium text-white"
          >
            Lưu kiểm tra tuần ({summary.weekLabel})
          </button>

          {weeklyReviews.length > 0 && (
            <div className="border-t border-[rgba(17,19,21,0.08)] pt-3 space-y-2">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#646970]">
                Lịch sử kiểm tra ({weeklyReviews.length} tuần · {worthCount} ghi nhận giá trị)
              </p>
              {weeklyReviews.slice(0, 3).map((r) => (
                <div key={r.id} className="rounded-[10px] bg-[#F6F6F4] px-3 py-2 text-[12px]">
                  <div className="flex items-center justify-between text-[#646970]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#0F766E]">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Tuần {r.weekLabel}
                    </span>
                    <span className="tabular-nums">{formatDateShort(r.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[#111315]">{r.adjustment}</p>
                  {(r.worthLabel || r.skipLabel) && (
                    <p className="mt-0.5 text-[#646970]">
                      {r.worthLabel ? `Xứng đáng: ${r.worthLabel}` : ''}
                      {r.worthLabel && r.skipLabel ? ' · ' : ''}
                      {r.skipLabel ? `Dễ bỏ qua: ${r.skipLabel}` : ''}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function WeeklyReviewSheet(props: WeeklyReviewSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Kiểm tra cuối tuần (2 phút)"
      subtitle="Rà soát nhịp chi và hạnh phúc bền vững"
    >
      {props.open && <WeeklyReviewForm {...props} />}
    </BottomSheet>
  );
}
