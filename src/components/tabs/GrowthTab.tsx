import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Clock, Plus, Repeat2, Trash2 } from 'lucide-react';
import {
  COOLING_OFF_MS,
  FIXED_SAVINGS_RATE,
  IMPULSE_TRIGGER_META,
  SCENARIO_RATES,
  calculateFutureValue,
  calculateRunwayMonths,
  calculateWorkHours,
  simulateGrowth,
} from '../../lib/finance';
import {
  formatCountdown,
  formatVND,
  formatVNDCompact,
  formatWorkHours,
} from '../../lib/format';
import type {
  CoolingItem,
  ImpulseTrigger,
  ReturnScenario,
  ScienceId,
  SimulatorConfig,
  UserProfile,
} from '../../types/finance';
import { CompoundChart } from '../ui/CompoundChart';
import { ScienceBadge } from '../ui/ScienceBadge';

export type GrowthSection = 'simulator' | 'cooling';

interface GrowthTabProps {
  profile: UserProfile;
  currentNetWorth: number;
  monthlyNeeds: number;
  simulator: SimulatorConfig;
  coolingBox: CoolingItem[];
  activeSection: GrowthSection;
  onChangeSection: (section: GrowthSection) => void;
  onUpdateSimulator: (patch: Partial<SimulatorConfig>) => void;
  onOpenSmallHabit: () => void;
  onOpenAddCooling: () => void;
  onResolveCooling: (
    id: string,
    resolution: 'skipped' | 'bought',
    options?: { logExpense?: boolean; transferToSavings?: boolean }
  ) => void;
  onDeleteCooling: (id: string) => void;
  onOpenScience: (id: ScienceId) => void;
}

export function GrowthTab({
  profile,
  currentNetWorth,
  monthlyNeeds,
  simulator,
  coolingBox,
  activeSection,
  onChangeSection,
  onUpdateSimulator,
  onOpenSmallHabit,
  onOpenAddCooling,
  onResolveCooling,
  onDeleteCooling,
  onOpenScience,
}: GrowthTabProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [confirmBuyId, setConfirmBuyId] = useState<string | null>(null);
  const [confirmSkipId, setConfirmSkipId] = useState<string | null>(null);

  const waitingItems = useMemo(
    () => coolingBox.filter((i) => i.status === 'waiting'),
    [coolingBox]
  );
  const skippedItems = useMemo(
    () => coolingBox.filter((i) => i.status === 'skipped'),
    [coolingBox]
  );
  const boughtItems = useMemo(
    () => coolingBox.filter((i) => i.status === 'bought'),
    [coolingBox]
  );

  // Live 1-second tick only while Cooling-Off section is open and has waiting items
  useEffect(() => {
    if (activeSection !== 'cooling' || waitingItems.length === 0) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeSection, waitingItems.length]);

  const simResult = useMemo(
    () => simulateGrowth(simulator, profile.monthlyIncome),
    [simulator, profile.monthlyIncome]
  );

  const formatRatePct = (r: number) => `${(r * 100).toFixed(1).replace('.', ',')}%`;
  const smtStepVnd = Math.round((profile.monthlyIncome * simulator.escalationPct) / 100);
  const bonus13Half = Math.round(profile.monthlyIncome * 0.5);

  const currentRunway = calculateRunwayMonths(currentNetWorth, monthlyNeeds);
  const futureRunway = calculateRunwayMonths(simResult.finalDcaValue, monthlyNeeds);

  const totalKept = useMemo(
    () => skippedItems.reduce((sum, i) => sum + i.price, 0),
    [skippedItems]
  );
  const totalKeptHours = calculateWorkHours(
    totalKept,
    profile.monthlyIncome,
    profile.workHoursPerMonth
  );
  const totalKept10y = calculateFutureValue(totalKept, 0.08, 10);

  const topTrigger = useMemo(() => {
    const counts = new Map<ImpulseTrigger, number>();
    for (const item of coolingBox) {
      if (item.trigger) {
        counts.set(item.trigger, (counts.get(item.trigger) ?? 0) + 1);
      }
    }
    let bestKey: ImpulseTrigger | null = null;
    let bestCount = 0;
    for (const [key, count] of counts.entries()) {
      if (count > bestCount) {
        bestKey = key;
        bestCount = count;
      }
    }
    return bestKey ? { key: bestKey, count: bestCount } : null;
  }, [coolingBox]);

  const maxInitialInvest = Math.max(50_000_000, profile.initialCapital * 2, simulator.initialInvest);
  const maxMonthlyContrib = Math.max(
    10_000_000,
    Math.round(profile.monthlyIncome * 0.7),
    simulator.monthlyContribution
  );

  return (
    <div className="tab-enter space-y-3.5 px-4 pb-6">
      {/* Focused Sub-navigation Segmented Control */}
      <div className="grid grid-cols-2 rounded-[12px] bg-[#E8E8E4] p-1">
        <button
          type="button"
          onClick={() => onChangeSection('simulator')}
          className={`ios-press h-10 rounded-[9px] text-[13px] font-medium ${
            activeSection === 'simulator'
              ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
              : 'text-[#646970]'
          }`}
        >
          Mô phỏng Lãi kép
        </button>
        <button
          type="button"
          onClick={() => onChangeSection('cooling')}
          className={`ios-press tabular-nums h-10 rounded-[9px] text-[13px] font-medium ${
            activeSection === 'cooling'
              ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
              : 'text-[#646970]'
          }`}
        >
          Hộp chờ 48h{waitingItems.length > 0 ? ` (${waitingItems.length})` : ''}
        </button>
      </div>

      {activeSection === 'simulator' ? (
        <>
          {/* Projection Hero + Chart Card */}
          <section className="surface-card p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[#646970]">
                Dự kiến sau {simulator.years} năm
                {simulator.adjustInflation ? ' (thực tế)' : ''}
              </p>
              <ScienceBadge scienceId="future_self_continuity" onSelect={onOpenScience} compact />
            </div>
            <p className="tabular-nums mt-1 whitespace-nowrap text-[28px] font-semibold leading-8 tracking-[-0.02em] text-[#0F766E]">
              {formatVND(simResult.finalDcaValue)}
            </p>

            <div className="mt-2 mb-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#646970] tabular-nums">
              <span>
                Vốn góp:{' '}
                <strong className="text-[#111315]">
                  {formatVNDCompact(simResult.finalDcaPrincipal)}
                </strong>
              </span>
              <span>·</span>
              <span className="font-medium text-[#0F766E]">
                Cao hơn tiết kiệm cố định +{formatVNDCompact(Math.max(0, simResult.finalDelta))}
              </span>
            </div>

            <CompoundChart
              points={simResult.points}
              dcaRateLabel={formatRatePct(simResult.effectiveAnnualRate)}
              fixedRateLabel={formatRatePct(simResult.effectiveFixedRate)}
            />

            {/* Runway (Đệm tự chủ tài chính) Strip */}
            <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-[11px] bg-[#F6F6F4] p-3 text-[12px]">
              <div>
                <p className="text-[#646970]">Đệm tự chủ hiện tại</p>
                <p className="tabular-nums mt-0.5 whitespace-nowrap text-[14.5px] font-semibold text-[#111315]">
                  {currentRunway.toFixed(1).replace('.', ',')} tháng
                </p>
                <p className="text-[10.5px] text-[#8A9099]">chi phí thiết yếu</p>
              </div>
              <div className="border-l border-[rgba(17,19,21,0.08)] pl-3">
                <p className="text-[#646970]">Sau {simulator.years} năm</p>
                <p className="tabular-nums mt-0.5 whitespace-nowrap text-[14.5px] font-semibold text-[#0F766E]">
                  {futureRunway.toFixed(1).replace('.', ',')} tháng
                </p>
                <p className="text-[10.5px] text-[#8A9099]">chi phí thiết yếu</p>
              </div>
            </div>

            {/* 3 / 5 / 10-year Future Self-Continuity strip */}
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[rgba(17,19,21,0.07)] pt-3">
              {simResult.milestones.map((m) => (
                <div key={m.year} className="rounded-[10px] bg-[#F6F6F4] px-2.5 py-2">
                  <p className="text-[10.5px] font-medium text-[#646970]">Mốc {m.year} năm</p>
                  <p className="tabular-nums mt-0.5 text-[13.5px] font-semibold text-[#111315]">
                    {formatVNDCompact(m.dcaValue)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Compact Small Habit Calculator Trigger */}
          <button
            type="button"
            onClick={onOpenSmallHabit}
            className="ios-press surface-card flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Repeat2 className="h-[18px] w-[18px] shrink-0 text-[#0F766E]" strokeWidth={1.5} />
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium text-[#111315]">
                  Quy đổi thói quen chi nhỏ
                </p>
                <p className="text-[11.5px] text-[#646970]">
                  Xem giá trị 1 năm và lãi kép 10 năm
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#646970]" strokeWidth={1.6} />
          </button>

          {/* Interactive Controls Card */}
          <section className="surface-card p-4 space-y-3">
            {/* Return Scenarios */}
            <div>
              <span className="block text-[12px] font-medium text-[#646970]">
                Kịch bản lợi suất (danh nghĩa)
              </span>
              <div className="mt-1.5 grid grid-cols-3 rounded-[11px] bg-[#F0F0EC] p-1">
                {(['conservative', 'balanced', 'growth'] as ReturnScenario[]).map((key) => {
                  const s = SCENARIO_RATES[key];
                  const active = simulator.scenario === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onUpdateSimulator({ scenario: key })}
                      className={`ios-press flex h-11 flex-col items-center justify-center rounded-[8px] leading-tight ${
                        active
                          ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
                          : 'text-[#646970]'
                      }`}
                    >
                      <span className="text-[12px] font-medium">{s.label}</span>
                      <span className="tabular-nums text-[10.5px] text-[#646970]">{s.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggles: Bonus 13th + Inflation */}
            <div className="divide-y divide-[rgba(17,19,21,0.07)] border-y border-[rgba(17,19,21,0.07)]">
              <div className="flex min-h-[52px] items-center justify-between py-2">
                <div>
                  <p className="text-[13.5px] font-medium text-[#111315]">
                    Cộng 50% thưởng tháng 13 mỗi năm
                  </p>
                  <p className="text-[11.5px] text-[#646970] tabular-nums">
                    +{formatVND(bonus13Half)} vào tháng 12 hằng năm
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(simulator.includeBonus13th)}
                  onClick={() =>
                    onUpdateSimulator({ includeBonus13th: !simulator.includeBonus13th })
                  }
                  className={`ios-press ml-3 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    simulator.includeBonus13th
                      ? 'bg-[#0F766E] justify-end'
                      : 'bg-[#D6D8DC] justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                </button>
              </div>

              <div className="flex min-h-[52px] items-center justify-between py-2">
                <div>
                  <p className="text-[13.5px] font-medium text-[#111315]">Điều chỉnh lạm phát</p>
                  <p className="text-[11.5px] text-[#646970] tabular-nums">
                    Trừ 3,5%/năm (tiết kiệm gốc {(FIXED_SAVINGS_RATE * 100).toFixed(1).replace('.', ',')}%)
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={simulator.adjustInflation}
                  onClick={() =>
                    onUpdateSimulator({ adjustInflation: !simulator.adjustInflation })
                  }
                  className={`ios-press ml-3 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    simulator.adjustInflation
                      ? 'bg-[#0F766E] justify-end'
                      : 'bg-[#D6D8DC] justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-1">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#646970]">Vốn đầu tư ban đầu</span>
                <span className="tabular-nums font-semibold text-[#111315]">
                  {formatVND(simulator.initialInvest)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={maxInitialInvest}
                step={500_000}
                value={simulator.initialInvest}
                onChange={(e) => onUpdateSimulator({ initialInvest: Number(e.target.value) })}
                aria-label="Vốn đầu tư ban đầu"
                className="ios-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#646970]">Góp đều hàng tháng (DCA)</span>
                <span className="tabular-nums font-semibold text-[#111315]">
                  {formatVND(simulator.monthlyContribution)}
                </span>
              </div>
              <input
                type="range"
                min={500_000}
                max={maxMonthlyContrib}
                step={250_000}
                value={simulator.monthlyContribution}
                onChange={(e) =>
                  onUpdateSimulator({ monthlyContribution: Number(e.target.value) })
                }
                aria-label="Góp đều hàng tháng"
                className="ios-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#646970]">Thời gian tích sản</span>
                <span className="tabular-nums font-semibold text-[#111315]">
                  {simulator.years} năm
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                step={1}
                value={simulator.years}
                onChange={(e) => onUpdateSimulator({ years: Number(e.target.value) })}
                aria-label="Thời gian tích sản"
                className="ios-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between gap-2 text-[13px]">
                <span className="text-[#646970]">Save More Tomorrow mỗi năm</span>
                <span className="tabular-nums font-semibold text-[#0F766E]">
                  +{simulator.escalationPct}%/năm
                </span>
              </div>
              <p className="text-[11.5px] text-[#646970] tabular-nums">
                {simulator.escalationPct === 0
                  ? 'Giữ nguyên mức góp cố định khi tăng lương'
                  : `Tăng thêm ~${formatVND(smtStepVnd)}/tháng mỗi lần tăng lương`}
              </p>
              <input
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={simulator.escalationPct}
                onChange={(e) => onUpdateSimulator({ escalationPct: Number(e.target.value) })}
                aria-label="Tỷ lệ tăng tiết kiệm mỗi năm"
                className="ios-slider"
              />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[rgba(17,19,21,0.07)] pt-3">
              <ScienceBadge scienceId="save_more_tomorrow" onSelect={onOpenScience} compact />
              <ScienceBadge scienceId="low_cost_discipline" onSelect={onOpenScience} compact />
            </div>
          </section>
        </>
      ) : (
        <>
          {/* Kept Money Achievement Summary + Top Trigger Insight */}
          <section className="surface-card p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-[#646970]">Tiền đã giữ lại được</p>
              <ScienceBadge scienceId="pain_of_paying" onSelect={onOpenScience} compact />
            </div>
            <p className="tabular-nums mt-1 whitespace-nowrap text-[28px] font-semibold leading-8 tracking-[-0.02em] text-[#0F766E]">
              {formatVND(totalKept)}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[rgba(17,19,21,0.07)] pt-3 text-[12px]">
              <div>
                <p className="text-[#646970]">Thời gian sống đã giữ</p>
                <p className="tabular-nums mt-0.5 text-[14.5px] font-semibold text-[#111315]">
                  {formatWorkHours(totalKeptHours)} làm việc
                </p>
              </div>
              <div className="border-l border-[rgba(17,19,21,0.08)] pl-3">
                <p className="text-[#646970]">Nếu đầu tư 10 năm (8%)</p>
                <p className="tabular-nums mt-0.5 text-[14.5px] font-semibold text-[#0F766E]">
                  {formatVND(totalKept10y)}
                </p>
              </div>
            </div>

            {topTrigger && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[rgba(17,19,21,0.07)] pt-2.5 text-[12px]">
                <span className="text-[#646970]">
                  Tác nhân phổ biến:{' '}
                  <strong className="font-medium text-[#111315]">
                    {IMPULSE_TRIGGER_META[topTrigger.key].label}
                  </strong>{' '}
                  <span className="tabular-nums">({topTrigger.count} lần)</span>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenScience('habit_friction')}
                  className="shrink-0 font-medium text-[#0F766E] underline underline-offset-2"
                >
                  Cơ chế
                </button>
              </div>
            )}
          </section>

          {/* Add Button */}
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[13px] font-semibold text-[#111315]">
              Đang chờ nguội cảm xúc ({waitingItems.length})
            </h2>
            <button
              type="button"
              onClick={onOpenAddCooling}
              className="ios-press inline-flex h-9 items-center gap-1 rounded-full bg-[#111315] px-3.5 text-[12.5px] font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
              Thêm món đồ
            </button>
          </div>

          {/* Waiting Items */}
          {waitingItems.length === 0 ? (
            <section className="surface-card p-5 text-center">
              <p className="text-[14px] font-medium text-[#111315]">Không có món nào đang chờ</p>
              <p className="mt-1 text-[12.5px] text-[#646970]">
                Mỗi khi muốn mua khoản hưởng thụ trên 500.000 ₫, thêm vào đây để tạm dừng 48 giờ.
              </p>
            </section>
          ) : (
            <div className="space-y-3">
              {waitingItems.map((item) => {
                const createdMs = new Date(item.createdAt).getTime();
                const remainingMs = Math.max(0, createdMs + COOLING_OFF_MS - nowMs);
                const isReady = remainingMs === 0;
                const workHours = calculateWorkHours(
                  item.price,
                  profile.monthlyIncome,
                  profile.workHoursPerMonth
                );
                const opp10y = calculateFutureValue(item.price, 0.08, 10);
                const progressPct = Math.min(
                  100,
                  Math.max(0, ((COOLING_OFF_MS - remainingMs) / COOLING_OFF_MS) * 100)
                );

                return (
                  <section key={item.id} className="surface-card p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[#111315]">{item.name}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {item.trigger && (
                            <span className="rounded-full bg-[#F0F0EC] px-2 py-0.5 text-[11px] font-medium text-[#646970]">
                              {IMPULSE_TRIGGER_META[item.trigger].shortLabel}
                            </span>
                          )}
                          {item.note && (
                            <span className="text-[12px] text-[#646970]">{item.note}</span>
                          )}
                        </div>
                      </div>
                      <p className="tabular-nums shrink-0 whitespace-nowrap text-[16px] font-semibold text-[#111315]">
                        {formatVND(item.price)}
                      </p>
                    </div>

                    {/* Countdown */}
                    <div className="mt-3 rounded-[11px] bg-[#F6F6F4] p-3">
                      <div className="flex items-center justify-between text-[12px]">
                        <span
                          className={`inline-flex items-center gap-1.5 font-medium ${
                            isReady ? 'text-[#0F766E]' : 'text-[#B45309]'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {isReady ? 'Đã hết 48 giờ chờ' : 'Còn lại trước khi quyết định'}
                        </span>
                        <span className="tabular-nums text-[14px] font-semibold text-[#111315]">
                          {isReady ? '00:00:00' : formatCountdown(remainingMs)}
                        </span>
                      </div>
                      <div className="mt-2 h-[5px] w-full overflow-hidden rounded-full bg-[#E3E4E6]">
                        <div
                          className="h-full rounded-full transition-[width] duration-300"
                          style={{
                            width: `${progressPct}%`,
                            backgroundColor: isReady ? '#0F766E' : '#B45309',
                          }}
                        />
                      </div>
                    </div>

                    {/* Dual Behavioral Lens */}
                    <div className="mt-3 grid grid-cols-2 gap-2.5 text-[12px]">
                      <div className="rounded-[10px] border border-[rgba(17,19,21,0.07)] px-3 py-2">
                        <p className="text-[#646970]">Chi phí thời gian sống</p>
                        <p className="tabular-nums mt-0.5 text-[14px] font-semibold text-[#111315]">
                          {formatWorkHours(workHours)}
                        </p>
                      </div>
                      <div className="rounded-[10px] border border-[rgba(17,19,21,0.07)] px-3 py-2">
                        <p className="text-[#646970]">Cơ hội 10 năm (8%)</p>
                        <p className="tabular-nums mt-0.5 whitespace-nowrap text-[14px] font-semibold text-[#0F766E]">
                          {formatVND(opp10y)}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    {confirmSkipId === item.id ? (
                      <div className="mt-3 rounded-[10px] bg-[#F6F6F4] p-2.5 space-y-2">
                        <p className="text-[12px] text-[#646970]">
                          Chuyển khoản tiền giữ lại này vào Tích luỹ / Quỹ khẩn cấp ngay?
                        </p>
                        <div className="grid grid-cols-1 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onResolveCooling(item.id, 'skipped', { transferToSavings: true });
                              setConfirmSkipId(null);
                            }}
                            className="ios-press h-10 rounded-[9px] bg-[#0F766E] text-[13px] font-medium text-white tabular-nums"
                          >
                            Chuyển vào Tích luỹ (+{formatVND(item.price)})
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onResolveCooling(item.id, 'skipped', { transferToSavings: false });
                              setConfirmSkipId(null);
                            }}
                            className="ios-press h-10 rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white text-[12.5px] font-medium text-[#111315]"
                          >
                            Chỉ đánh dấu bỏ qua
                          </button>
                        </div>
                      </div>
                    ) : confirmBuyId === item.id ? (
                      <div className="mt-3 rounded-[10px] bg-[#F6F6F4] p-2.5 space-y-2">
                        <p className="text-[12px] text-[#646970]">
                          Ghi nhận khoản mua này vào chi tiêu Hưởng thụ tháng hiện tại?
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onResolveCooling(item.id, 'bought', { logExpense: true });
                              setConfirmBuyId(null);
                            }}
                            className="ios-press h-10 rounded-[9px] bg-[#111315] text-[12.5px] font-medium text-white"
                          >
                            Mua & ghi chi
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onResolveCooling(item.id, 'bought', { logExpense: false });
                              setConfirmBuyId(null);
                            }}
                            className="ios-press h-10 rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white text-[12.5px] font-medium text-[#111315]"
                          >
                            Chỉ đánh dấu mua
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmBuyId(null);
                            setConfirmSkipId(item.id);
                          }}
                          className="ios-press h-11 rounded-[10px] bg-[#0F766E] text-[13.5px] font-medium text-white"
                        >
                          Bỏ qua, giữ tiền
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmSkipId(null);
                            setConfirmBuyId(item.id);
                          }}
                          className="ios-press h-11 rounded-[10px] border border-[rgba(17,19,21,0.12)] bg-white text-[13.5px] font-medium text-[#111315]"
                        >
                          Vẫn quyết định mua
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          {/* Resolved History */}
          {(skippedItems.length > 0 || boughtItems.length > 0) && (
            <section className="surface-card p-4">
              <h3 className="text-[12.5px] font-semibold text-[#646970]">Lịch sử quyết định</h3>
              <div className="mt-2 divide-y divide-[rgba(17,19,21,0.07)]">
                {[...skippedItems, ...boughtItems].map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-[#111315]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                        {item.status === 'skipped' ? (
                          <span className="inline-flex items-center gap-1 text-[#0F766E]">
                            <CheckCircle2 className="h-3 w-3" strokeWidth={1.7} />
                            {item.transferredToSavings
                              ? 'Đã chuyển vào Tích luỹ'
                              : 'Đã bỏ qua, giữ được tiền'}
                          </span>
                        ) : (
                          <span className="text-[#646970]">Đã cân nhắc và mua</span>
                        )}
                      </p>
                    </div>
                    <span
                      className={`tabular-nums whitespace-nowrap text-[13.5px] font-semibold ${
                        item.status === 'skipped' ? 'text-[#0F766E]' : 'text-[#646970]'
                      }`}
                    >
                      {item.status === 'skipped' ? '+' : ''}
                      {formatVND(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteCooling(item.id)}
                      aria-label={`Xoá ${item.name}`}
                      className="ios-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#8A9099] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
