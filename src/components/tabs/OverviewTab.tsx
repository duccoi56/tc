import {
  CalendarCheck2,
  Check,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { MICRO_ACTIONS } from '../../data/science';
import type { FinancialSnapshot } from '../../lib/finance';
import { formatDateShort, formatVND, formatVNDCompact, getDateKey } from '../../lib/format';
import type {
  MicroActionState,
  ScienceId,
  UserProfile,
  WeeklyReviewEntry,
} from '../../types/finance';
import { ScienceBadge } from '../ui/ScienceBadge';

interface OverviewTabProps {
  profile: UserProfile;
  snapshot: FinancialSnapshot;
  microAction: MicroActionState;
  weeklyReviews: WeeklyReviewEntry[];
  waitingCoolingCount: number;
  now: Date;
  onToggleMicroAction: () => void;
  onNextMicroAction: () => void;
  onOpenSafeDetail: () => void;
  onOpenLiquidity: () => void;
  onOpenWeeklyReview: () => void;
  onOpenScience: (id: ScienceId) => void;
  onOpenCoolingBox: () => void;
}

const CATEGORY_DOT = {
  needs: { label: 'Thiết yếu', color: '#475569' },
  wants: { label: 'Hưởng thụ', color: '#B45309' },
  savings: { label: 'Tích luỹ', color: '#0F766E' },
};

export function OverviewTab({
  profile,
  snapshot,
  microAction,
  weeklyReviews,
  waitingCoolingCount,
  now,
  onToggleMicroAction,
  onNextMicroAction,
  onOpenSafeDetail,
  onOpenLiquidity,
  onOpenWeeklyReview,
  onOpenScience,
  onOpenCoolingBox,
}: OverviewTabProps) {
  const todayKey = getDateKey(now);
  const actionTemplate = MICRO_ACTIONS[microAction.index % MICRO_ACTIONS.length];
  const isCompletedToday = Boolean(microAction.completedDates[todayKey]);

  const minMarkerPct =
    snapshot.emergencyTargetMax > 0
      ? Math.min(100, (snapshot.emergencyTargetMin / snapshot.emergencyTargetMax) * 100)
      : 50;
  const emergencyOk = snapshot.emergencyCurrent >= snapshot.emergencyTargetMin;

  const recentTx = snapshot.currentMonthTransactions.slice(0, 3);
  const latestReview = weeklyReviews[0];

  return (
    <div className="tab-enter space-y-3.5 px-4 pb-6">
      {/* Hero Net Worth & Emergency Fund Card */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] font-medium text-[#646970]">Tài sản ròng hiện tại</p>
          <ScienceBadge scienceId="mental_accounting" onSelect={onOpenScience} compact />
        </div>
        <p className="tabular-nums mt-1.5 whitespace-nowrap text-[32px] font-semibold leading-[38px] tracking-[-0.025em] text-[#111315]">
          {formatVND(snapshot.netWorth)}
        </p>

        {/* Tappable Emergency Fund Progress -> Liquidity Layers Sheet */}
        <button
          type="button"
          onClick={onOpenLiquidity}
          className="ios-press mt-5 block w-full border-t border-[rgba(17,19,21,0.07)] pt-4 text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#111315]">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" strokeWidth={1.5} />
              Quỹ khẩn cấp
            </span>
            <span className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#646970]">
              Tầng thanh khoản
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </span>
          </div>

          <div className="relative mt-2.5 h-[8px] w-full rounded-full bg-[#ECECE8]">
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              style={{
                width: `${snapshot.emergencyProgressPct}%`,
                backgroundColor: emergencyOk ? '#0F766E' : '#111315',
              }}
            />
            {profile.emergencyTargetMonths > 3 && (
              <div
                className="absolute -top-[2px] h-[12px] w-[1.5px] bg-[#646970]/60"
                style={{ left: `${minMarkerPct}%` }}
                title={`Mốc tối thiểu 3 tháng: ${formatVND(snapshot.emergencyTargetMin)}`}
              />
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-[11.5px] text-[#646970] tabular-nums">
            <span>
              <strong className="font-semibold text-[#111315]">
                {formatVND(snapshot.emergencyCurrent)}
              </strong>{' '}
              ({snapshot.emergencyMonthsCovered.toFixed(1).replace('.', ',')} th)
            </span>
            <span>
              {profile.emergencyTargetMonths > 3
                ? `Mốc 3th: ${formatVNDCompact(snapshot.emergencyTargetMin)} · `
                : ''}
              Đích: {formatVNDCompact(snapshot.emergencyTargetMax)}
            </span>
          </div>
        </button>
      </section>

      {/* Safe-to-Spend Card */}
      <button
        type="button"
        onClick={onOpenSafeDetail}
        className="ios-press surface-card block w-full p-4 text-left"
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#646970]">An toàn để tiêu</span>
          <span className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#646970]">
            Chi tiết
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11.5px] text-[#646970]">Hôm nay</p>
            <p
              className={`tabular-nums mt-0.5 whitespace-nowrap text-[22px] font-semibold leading-7 tracking-[-0.02em] ${
                snapshot.safeToday < 0 ? 'text-[#B91C1C]' : 'text-[#0F766E]'
              }`}
            >
              {formatVND(snapshot.safeToday)}
            </p>
            <p className="mt-1 text-[11.5px] text-[#646970] tabular-nums">
              Đã tiêu {formatVND(snapshot.spentToday)}
            </p>
          </div>
          <div className="border-l border-[rgba(17,19,21,0.08)] pl-3.5">
            <p className="text-[11.5px] text-[#646970]">
              Tuần này ({snapshot.daysLeftInWeek} ngày)
            </p>
            <p
              className={`tabular-nums mt-0.5 whitespace-nowrap text-[19px] font-semibold leading-7 tracking-[-0.015em] ${
                snapshot.safeThisWeek < 0 ? 'text-[#B91C1C]' : 'text-[#111315]'
              }`}
            >
              {formatVND(snapshot.safeThisWeek)}
            </p>
            <p className="mt-1 text-[11.5px] text-[#646970] tabular-nums">
              Còn {snapshot.remainingDaysInMonth} ngày trong tháng
            </p>
          </div>
        </div>
      </button>

      {/* Today's Single Scientific Micro-Action */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[#646970]">1 hành động khoa học hôm nay</span>
          <button
            type="button"
            onClick={onNextMicroAction}
            className="ios-press inline-flex min-h-[32px] items-center gap-1 rounded-full px-2 text-[11.5px] font-medium text-[#646970] hover:bg-[#F6F6F4] hover:text-[#111315]"
          >
            <RefreshCw className="h-3 w-3" strokeWidth={1.5} />
            Đổi gợi ý
          </button>
        </div>

        <div className="mt-2.5 flex items-start gap-2.5">
          <button
            type="button"
            onClick={onToggleMicroAction}
            aria-label={isCompletedToday ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'}
            className="ios-press -ml-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                isCompletedToday
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[rgba(17,19,21,0.22)] bg-white text-transparent'
              }`}
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <p
              className={`text-[14.5px] font-semibold leading-5 ${
                isCompletedToday ? 'text-[#646970] line-through' : 'text-[#111315]'
              }`}
            >
              {actionTemplate.title(profile.monthlyIncome, profile.payday)}
            </p>
            <p className="mt-1 text-[13px] leading-[19px] text-[#646970]">
              {actionTemplate.detail(profile.monthlyIncome, profile.payday)}
            </p>
            <div className="mt-2.5">
              <ScienceBadge scienceId={actionTemplate.scienceId} onSelect={onOpenScience} compact />
            </div>
          </div>
        </div>
      </section>

      {/* Compact Weekly Review Prompt */}
      <button
        type="button"
        onClick={onOpenWeeklyReview}
        className="ios-press surface-card flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <CalendarCheck2 className="h-[18px] w-[18px] shrink-0 text-[#0F766E]" strokeWidth={1.5} />
          <div className="min-w-0">
            <p className="text-[13.5px] font-medium text-[#111315]">
              Kiểm tra cuối tuần (2 phút)
            </p>
            <p className="truncate text-[11.5px] text-[#646970]">
              {latestReview
                ? `Lần gần nhất: tuần ${latestReview.weekLabel}`
                : 'Rà soát nhịp chi & hạnh phúc bền vững'}
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#646970]" strokeWidth={1.6} />
      </button>

      {/* Subtle Cooling-Off Status Link (only if items waiting) */}
      {waitingCoolingCount > 0 && (
        <button
          type="button"
          onClick={onOpenCoolingBox}
          className="ios-press surface-card flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#B45309]" />
            <span className="text-[13.5px] font-medium text-[#111315]">
              Hộp chờ 48 giờ đang giữ{' '}
              <span className="tabular-nums font-semibold text-[#B45309]">
                {waitingCoolingCount}
              </span>{' '}
              món đồ
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#646970]" strokeWidth={1.6} />
        </button>
      )}

      {/* Recent Transactions Preview */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-[#111315]">Giao dịch gần đây</h2>
          <button
            type="button"
            onClick={onOpenSafeDetail}
            className="text-[12px] font-medium text-[#0F766E]"
          >
            Xem tất cả ({snapshot.currentMonthTransactions.length})
          </button>
        </div>

        {recentTx.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#646970]">
            Chưa có giao dịch nào trong tháng này. Nhấn "+ Ghi chi" để thêm khoản đầu tiên.
          </p>
        ) : (
          <div className="mt-2.5 divide-y divide-[rgba(17,19,21,0.07)]">
            {recentTx.map((tx) => {
              const meta = CATEGORY_DOT[tx.category];
              return (
                <div key={tx.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-[#111315]">{tx.note}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[#646970]">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span>{meta.label}</span>
                      <span>·</span>
                      <span className="tabular-nums">{formatDateShort(tx.createdAt)}</span>
                    </p>
                  </div>
                  <span
                    className={`tabular-nums shrink-0 text-[14px] font-semibold ${
                      tx.category === 'savings' ? 'text-[#0F766E]' : 'text-[#111315]'
                    }`}
                  >
                    {tx.category === 'savings' ? '+' : '-'}
                    {formatVND(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
