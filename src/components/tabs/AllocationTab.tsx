import { useMemo } from 'react';
import { CalendarDays, Check, Gift, Play, Plus, Trash2 } from 'lucide-react';
import { calculateMonthlyBuckets, calculateSinkingFundMonthly } from '../../lib/finance';
import { formatVND, formatVNDCompact } from '../../lib/format';
import type {
  BudgetConfig,
  BudgetMode,
  CapitalSplit,
  IfThenRule,
  ScienceId,
  SinkingFund,
  UserProfile,
} from '../../types/finance';
import { ScienceBadge } from '../ui/ScienceBadge';
import { StackedBar } from '../ui/StackedBar';

interface AllocationTabProps {
  profile: UserProfile;
  capitalSplit: CapitalSplit;
  budget: BudgetConfig;
  rules: IfThenRule[];
  sinkingFunds: SinkingFund[];
  paydayDoneThisMonth: boolean;
  now: Date;
  onUpdateCapitalSplit: (key: keyof CapitalSplit, value: number) => void;
  onResetCapitalSplit: () => void;
  onSetBudgetMode: (mode: BudgetMode) => void;
  onUpdateBudgetPct: (key: 'needsPct' | 'wantsPct' | 'savingsPct', value: number) => void;
  onToggleRuleEnabled: (id: string) => void;
  onToggleRuleChecked: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onOpenAddRule: () => void;
  onOpenPaydayFlow: () => void;
  onOpenSinkingFunds: () => void;
  onOpenWindfall: () => void;
  onOpenScience: (id: ScienceId) => void;
}

const BUDGET_MODES: Array<{ key: BudgetMode; label: string }> = [
  { key: '50_30_20', label: '50/30/20' },
  { key: '50_20_30', label: '50/20/30' },
  { key: 'custom', label: 'Tuỳ chỉnh' },
];

export function AllocationTab({
  profile,
  capitalSplit,
  budget,
  rules,
  sinkingFunds,
  paydayDoneThisMonth,
  now,
  onUpdateCapitalSplit,
  onResetCapitalSplit,
  onSetBudgetMode,
  onUpdateBudgetPct,
  onToggleRuleEnabled,
  onToggleRuleChecked,
  onDeleteRule,
  onOpenAddRule,
  onOpenPaydayFlow,
  onOpenSinkingFunds,
  onOpenWindfall,
  onOpenScience,
}: AllocationTabProps) {
  const buckets = calculateMonthlyBuckets(profile.monthlyIncome, budget);
  const capitalTotal = Math.max(0, profile.initialCapital);
  const capitalStep = capitalTotal >= 10_000_000 ? 500_000 : 100_000;

  const paydayRules = rules.filter((r) => r.isPaydayStep && r.enabled);
  const paydayCheckedCount = paydayRules.filter((r) => r.checkedThisMonth).length;

  const sinkingMonthlyTotal = useMemo(
    () =>
      sinkingFunds.reduce(
        (sum, f) => sum + calculateSinkingFundMonthly(f, now).monthlyNeeded,
        0
      ),
    [sinkingFunds, now]
  );

  return (
    <div className="tab-enter space-y-3.5 px-4 pb-6">
      {/* Monthly Cashflow Allocation */}
      <section className="surface-card p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[12px] font-medium text-[#646970]">Phân bổ dòng tiền hàng tháng</p>
            <p className="tabular-nums mt-0.5 whitespace-nowrap text-[22px] font-semibold tracking-[-0.02em] text-[#111315]">
              {formatVND(profile.monthlyIncome)}
            </p>
          </div>
          <ScienceBadge scienceId="rule_50_30_20" onSelect={onOpenScience} compact />
        </div>

        {/* Mode Switcher */}
        <div className="mt-3.5 grid grid-cols-3 rounded-[11px] bg-[#F0F0EC] p-1">
          {BUDGET_MODES.map((m) => {
            const active = budget.mode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onSetBudgetMode(m.key)}
                className={`ios-press tabular-nums h-10 rounded-[8px] text-[13px] font-medium ${
                  active
                    ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
                    : 'text-[#646970] hover:text-[#111315]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <StackedBar
            height={11}
            ariaLabel="Biểu đồ phân bổ thu nhập hàng tháng"
            segments={[
              { key: 'needs', label: 'Thiết yếu', value: budget.needsPct, color: '#334155' },
              { key: 'wants', label: 'Hưởng thụ', value: budget.wantsPct, color: '#B45309' },
              { key: 'savings', label: 'Tích luỹ', value: budget.savingsPct, color: '#0F766E' },
            ]}
          />
        </div>

        <div className="mt-4 space-y-3">
          {[
            {
              key: 'needsPct' as const,
              label: 'Thiết yếu',
              sub: 'Nhà ở, ăn uống, đi lại, hoá đơn',
              pct: budget.needsPct,
              amount: buckets.needs,
              color: '#334155',
            },
            {
              key: 'wantsPct' as const,
              label: 'Hưởng thụ không tội lỗi',
              sub: 'Trải nghiệm, cà phê, sở thích',
              pct: budget.wantsPct,
              amount: buckets.wants,
              color: '#B45309',
            },
            {
              key: 'savingsPct' as const,
              label: 'Tích luỹ & Đầu tư',
              sub: 'Quỹ khẩn cấp, ETF, quỹ mở',
              pct: budget.savingsPct,
              amount: buckets.savings,
              color: '#0F766E',
            },
          ].map((row) => (
            <div key={row.key}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[14px] font-medium text-[#111315]">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="truncate">{row.label}</span>
                  </p>
                  <p className="pl-[18px] text-[11.5px] text-[#646970]">{row.sub}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums whitespace-nowrap text-[14.5px] font-semibold text-[#111315]">
                    {formatVND(row.amount)}
                  </p>
                  <p className="tabular-nums text-[11.5px] font-medium text-[#646970]">
                    {row.pct}%
                  </p>
                </div>
              </div>
              {budget.mode === 'custom' && (
                <div className="pl-[18px] -mb-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={row.pct}
                    onChange={(e) => onUpdateBudgetPct(row.key, Number(e.target.value))}
                    aria-label={`Tỷ lệ ${row.label}`}
                    className="ios-slider"
                    style={{ ['--slider-accent' as string]: row.color }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Compact 2-column Sheet Triggers: Sinking Funds & Windfall */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenSinkingFunds}
          className="ios-press surface-card p-3.5 text-left"
        >
          <CalendarDays className="h-[18px] w-[18px] text-[#0F766E]" strokeWidth={1.5} />
          <p className="mt-2 text-[13.5px] font-semibold text-[#111315]">Quỹ không đều</p>
          <p className="tabular-nums mt-0.5 text-[11.5px] text-[#646970]">
            ~{formatVNDCompact(sinkingMonthlyTotal)}/tháng · {sinkingFunds.length} quỹ
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenWindfall}
          className="ios-press surface-card p-3.5 text-left"
        >
          <Gift className="h-[18px] w-[18px] text-[#B45309]" strokeWidth={1.5} />
          <p className="mt-2 text-[13.5px] font-semibold text-[#111315]">Thưởng đột xuất</p>
          <p className="mt-0.5 text-[11.5px] text-[#646970] whitespace-nowrap">
            Lương 13 · thưởng dự án
          </p>
        </button>
      </div>

      {/* Initial Capital Allocation Plan */}
      <section className="surface-card p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[12px] font-medium text-[#646970]">Kế hoạch vốn ban đầu</p>
            <p className="tabular-nums mt-0.5 whitespace-nowrap text-[22px] font-semibold tracking-[-0.02em] text-[#111315]">
              {formatVND(capitalTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={onResetCapitalSplit}
            className="ios-press min-h-[32px] rounded-full border border-[rgba(17,19,21,0.09)] px-2.5 text-[11.5px] font-medium text-[#646970] hover:text-[#111315]"
          >
            Gợi ý mặc định
          </button>
        </div>

        <div className="mt-3.5">
          <StackedBar
            height={10}
            ariaLabel="Biểu đồ phân bổ vốn ban đầu"
            segments={[
              { key: 'emergency', label: 'Quỹ khẩn cấp', value: capitalSplit.emergency, color: '#0F766E' },
              { key: 'invest', label: 'Đầu tư kỷ luật', value: capitalSplit.invest, color: '#334155' },
              { key: 'skill', label: 'Kỹ năng sinh lời', value: capitalSplit.skill, color: '#B45309' },
            ]}
          />
        </div>

        <div className="mt-3.5 space-y-2">
          {[
            {
              key: 'emergency' as const,
              label: 'Nền tảng Quỹ khẩn cấp',
              hint: 'Tiết kiệm kỳ hạn ngắn, thanh khoản cao',
              value: capitalSplit.emergency,
              color: '#0F766E',
            },
            {
              key: 'invest' as const,
              label: 'Vốn khởi động đầu tư kỷ luật',
              hint: 'ETF chỉ số / Quỹ mở chi phí thấp',
              value: capitalSplit.invest,
              color: '#334155',
            },
            {
              key: 'skill' as const,
              label: 'Quỹ nâng cao kỹ năng sinh lời',
              hint: 'Đòn bẩy thu nhập cao nhất giai đoạn đầu',
              value: capitalSplit.skill,
              color: '#B45309',
            },
          ].map((item) => {
            const pct = capitalTotal > 0 ? Math.round((item.value / capitalTotal) * 100) : 0;
            return (
              <div key={item.key} className="pt-1">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium text-[#111315]">{item.label}</p>
                    <p className="text-[11.5px] text-[#646970]">{item.hint}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="tabular-nums whitespace-nowrap text-[14px] font-semibold text-[#111315]">
                      {formatVND(item.value)}
                    </span>
                    <span className="tabular-nums ml-1.5 text-[11.5px] text-[#646970]">
                      ({pct}%)
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={capitalTotal}
                  step={capitalStep}
                  value={item.value}
                  onChange={(e) => onUpdateCapitalSplit(item.key, Number(e.target.value))}
                  aria-label={item.label}
                  className="ios-slider -mb-1"
                  style={{ ['--slider-accent' as string]: item.color }}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Payday Checklist & If-Then Rules */}
      <section className="surface-card p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111315]">
              Checklist ngày lương & Quy tắc "Nếu–Thì"
            </h2>
            <p className="mt-0.5 text-[12px] text-[#646970] tabular-nums">
              Ngày mùng {profile.payday}: đã xong {paydayCheckedCount}/{paydayRules.length} bước
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddRule}
            className="ios-press inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#111315] px-3 text-[12px] font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            Thêm
          </button>
        </div>

        {/* 60-second Payday Routine Trigger */}
        <button
          type="button"
          onClick={onOpenPaydayFlow}
          className={`ios-press mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[11px] border text-[13.5px] font-medium ${
            paydayDoneThisMonth
              ? 'border-[rgba(15,118,110,0.22)] bg-[rgba(15,118,110,0.07)] text-[#0F766E]'
              : 'border-[#0F766E] bg-[#0F766E] text-white'
          }`}
        >
          {paydayDoneThisMonth ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2} />
              Đã chạy quy trình ngày lương tháng này
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" strokeWidth={1.8} />
              Thực hiện ngày lương (60 giây)
            </>
          )}
        </button>

        <div className="mt-3 divide-y divide-[rgba(17,19,21,0.07)]">
          {rules.map((rule) => (
            <div key={rule.id} className="py-3 first:pt-1 last:pb-1">
              <div className="flex items-start gap-2.5">
                {rule.isPaydayStep ? (
                  <button
                    type="button"
                    onClick={() => onToggleRuleChecked(rule.id)}
                    aria-label={rule.checkedThisMonth ? 'Bỏ đánh dấu bước ngày lương' : 'Đánh dấu hoàn thành'}
                    className="ios-press -ml-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-[6px] border transition-colors ${
                        rule.checkedThisMonth
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[rgba(17,19,21,0.22)] bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onToggleRuleEnabled(rule.id)}
                    aria-label={rule.enabled ? 'Tắt quy tắc' : 'Bật quy tắc'}
                    className="ios-press -ml-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center"
                  >
                    <span
                      className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                        rule.enabled ? 'bg-[#0F766E] justify-end' : 'bg-[#D6D8DC] justify-start'
                      }`}
                    >
                      <span className="h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                    </span>
                  </button>
                )}

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[13.5px] leading-[19px] ${
                      !rule.enabled
                        ? 'text-[#8A9099]'
                        : rule.isPaydayStep && rule.checkedThisMonth
                          ? 'text-[#646970] line-through'
                          : 'text-[#111315]'
                    }`}
                  >
                    <span className="font-semibold">Nếu</span> {rule.trigger}{' '}
                    <span className="font-semibold text-[#0F766E]">→ Thì</span> {rule.action}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {rule.scienceId && (
                        <ScienceBadge
                          scienceId={rule.scienceId}
                          onSelect={onOpenScience}
                          compact
                        />
                      )}
                      {rule.isPaydayStep && (
                        <span className="rounded-full bg-[#F0F0EC] px-2 py-0.5 text-[10.5px] font-medium text-[#646970]">
                          Ngày lương
                        </span>
                      )}
                    </div>
                    {rule.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteRule(rule.id)}
                        aria-label="Xoá quy tắc"
                        className="ios-press flex h-8 w-8 items-center justify-center rounded-full text-[#8A9099] hover:bg-[#F6F6F4] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
