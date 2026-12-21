import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, RefreshCw, Settings2 } from 'lucide-react';
import { BottomTabBar } from './components/BottomTabBar';
import { AddCoolingItemSheet } from './components/sheets/AddCoolingItemSheet';
import { AddRuleSheet } from './components/sheets/AddRuleSheet';
import { EmergencyLiquiditySheet } from './components/sheets/EmergencyLiquiditySheet';
import { PaydayFlowSheet } from './components/sheets/PaydayFlowSheet';
import { QuickExpenseSheet } from './components/sheets/QuickExpenseSheet';
import { SafeToSpendDetailSheet } from './components/sheets/SafeToSpendDetailSheet';
import { ScenarioChecklistSheet } from './components/sheets/ScenarioChecklistSheet';
import { SettingsSheet } from './components/sheets/SettingsSheet';
import { SinkingFundsSheet } from './components/sheets/SinkingFundsSheet';
import { SmallHabitSheet } from './components/sheets/SmallHabitSheet';
import { WeeklyReviewSheet } from './components/sheets/WeeklyReviewSheet';
import { WindfallAllocatorSheet } from './components/sheets/WindfallAllocatorSheet';
import { AllocationTab } from './components/tabs/AllocationTab';
import { GrowthTab, type GrowthSection } from './components/tabs/GrowthTab';
import { OverviewTab } from './components/tabs/OverviewTab';
import { PlaybookTab } from './components/tabs/PlaybookTab';
import { ScienceDetailSheet } from './components/ui/ScienceDetailSheet';
import type { PlaybookCard, ScenarioChecklist } from './data/science';
import { buildMonthlySummaryText, calculateSafeToSpend } from './lib/finance';
import { formatVND, getDateKey } from './lib/format';
import { usePwaUpdater } from './lib/pwaUpdate';
import { useFinanceStore } from './store/useFinanceStore';
import type { AppTab, ScienceId } from './types/finance';

const TAB_HEADER: Record<AppTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Tổng quan',
    subtitle: 'Vững · Tài chính hành vi',
  },
  allocation: {
    title: 'Phân bổ & Quy tắc',
    subtitle: 'Tách ngăn rõ mục đích',
  },
  growth: {
    title: 'Tăng trưởng & Hộp chờ',
    subtitle: 'Lãi kép và kiểm soát bốc đồng',
  },
  playbook: {
    title: 'Thư viện Khoa học',
    subtitle: '9 nguyên lý có dẫn chứng',
  },
};

export default function App() {
  const store = useFinanceStore();
  const { state } = store;
  const pwa = usePwaUpdater();

  const [now, setNow] = useState<Date>(() => new Date());
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [growthSection, setGrowthSection] = useState<GrowthSection>('simulator');

  const [quickOpen, setQuickOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [safeDetailOpen, setSafeDetailOpen] = useState(false);
  const [liquidityOpen, setLiquidityOpen] = useState(false);
  const [weeklyReviewOpen, setWeeklyReviewOpen] = useState(false);
  const [paydayFlowOpen, setPaydayFlowOpen] = useState(false);
  const [sinkingOpen, setSinkingOpen] = useState(false);
  const [windfallOpen, setWindfallOpen] = useState(false);
  const [smallHabitOpen, setSmallHabitOpen] = useState(false);
  const [addRuleOpen, setAddRuleOpen] = useState(false);
  const [addCoolingOpen, setAddCoolingOpen] = useState(false);
  const [activeScenario, setActiveScenario] = useState<ScenarioChecklist | null>(null);
  const [scienceModalId, setScienceModalId] = useState<ScienceId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    const refreshDate = () => setNow(new Date());
    window.addEventListener('focus', refreshDate);
    return () => window.removeEventListener('focus', refreshDate);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, growthSection]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const snapshot = useMemo(
    () =>
      calculateSafeToSpend(
        state.profile,
        state.budget,
        state.capitalSplit,
        state.transactions,
        now
      ),
    [state.profile, state.budget, state.capitalSplit, state.transactions, now]
  );

  const summaryText = useMemo(
    () =>
      buildMonthlySummaryText(
        state.profile,
        state.budget,
        snapshot,
        state.coolingBox,
        state.sinkingFunds,
        now
      ),
    [state.profile, state.budget, snapshot, state.coolingBox, state.sinkingFunds, now]
  );

  const waitingCoolingCount = useMemo(
    () => state.coolingBox.filter((item) => item.status === 'waiting').length,
    [state.coolingBox]
  );

  const header = TAB_HEADER[activeTab];
  const todayKey = getDateKey(now);
  const paydayDoneThisMonth = Boolean(state.paydayLogs[snapshot.monthKey]);

  const handlePlaybookAction = (card: PlaybookCard) => {
    if (card.actionType === 'apply_rule' && card.ruleDraft) {
      store.addRule({
        trigger: card.ruleDraft.trigger,
        action: card.ruleDraft.action,
        isPaydayStep: card.ruleDraft.isPaydayStep,
        scienceId: card.scienceId,
        playbookCardId: card.id,
      });
      showToast('Đã thêm quy tắc vào mục Phân bổ.');
    } else if (card.actionType === 'apply_50_20_30') {
      store.setBudgetMode('50_20_30');
      showToast('Đã chuyển sang phân bổ tăng tốc 50/20/30.');
    } else if (card.actionType === 'open_cooling_box') {
      setGrowthSection('cooling');
      setActiveTab('growth');
    } else if (card.actionType === 'open_simulator') {
      setGrowthSection('simulator');
      setActiveTab('growth');
    }
  };

  return (
    <div className="app-shell">
      {/* Sticky Minimal Top Header */}
      <header className="safe-top sticky top-0 z-20 flex items-center justify-between gap-3 bg-[#F6F6F4]/92 px-4 pb-3 backdrop-blur-md">
        <div className="min-w-0">
          <p className="text-[11.5px] font-medium text-[#646970]">{header.subtitle}</p>
          <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#111315]">
            {header.title}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Hồ sơ và dữ liệu"
          className="ios-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(17,19,21,0.08)] bg-white text-[#111315]"
        >
          <Settings2 className="h-[19px] w-[19px]" strokeWidth={1.5} />
        </button>
      </header>

      {/* Subtle PWA Auto-Update Banner */}
      {(pwa.status === 'available' || pwa.status === 'updating') && (
        <div className="px-4 pb-2.5">
          <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[rgba(15,118,110,0.22)] bg-[rgba(15,118,110,0.08)] px-3.5 py-2 text-[12.5px] text-[#0F766E]">
            <span className="inline-flex items-center gap-2 font-medium">
              <RefreshCw
                className={`h-3.5 w-3.5 shrink-0 ${pwa.status === 'updating' ? 'animate-spin' : ''}`}
                strokeWidth={1.7}
              />
              {pwa.status === 'updating'
                ? 'Đang cập nhật phiên bản mới...'
                : 'Đã có phiên bản mới của Vững.'}
            </span>
            {pwa.status === 'available' && (
              <button
                type="button"
                onClick={pwa.applyUpdate}
                className="ios-press shrink-0 rounded-full bg-[#0F766E] px-3 py-1 text-[11.5px] font-medium text-white"
              >
                Cập nhật
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Scrollable Content */}
      <main className="main-scroll-pad flex-1">
        {activeTab === 'overview' && (
          <OverviewTab
            profile={state.profile}
            snapshot={snapshot}
            microAction={state.microAction}
            weeklyReviews={state.weeklyReviews}
            waitingCoolingCount={waitingCoolingCount}
            now={now}
            onToggleMicroAction={() => store.toggleMicroActionToday(todayKey)}
            onNextMicroAction={() => store.nextMicroAction(todayKey)}
            onOpenSafeDetail={() => setSafeDetailOpen(true)}
            onOpenLiquidity={() => setLiquidityOpen(true)}
            onOpenWeeklyReview={() => setWeeklyReviewOpen(true)}
            onOpenScience={setScienceModalId}
            onOpenCoolingBox={() => {
              setGrowthSection('cooling');
              setActiveTab('growth');
            }}
          />
        )}

        {activeTab === 'allocation' && (
          <AllocationTab
            profile={state.profile}
            capitalSplit={state.capitalSplit}
            budget={state.budget}
            rules={state.rules}
            sinkingFunds={state.sinkingFunds}
            paydayDoneThisMonth={paydayDoneThisMonth}
            now={now}
            onUpdateCapitalSplit={store.updateCapitalSplit}
            onResetCapitalSplit={() => {
              store.resetCapitalSplit();
              showToast('Đã đặt lại phân bổ vốn gợi ý.');
            }}
            onSetBudgetMode={store.setBudgetMode}
            onUpdateBudgetPct={store.updateBudgetPct}
            onToggleRuleEnabled={store.toggleRuleEnabled}
            onToggleRuleChecked={store.toggleRuleChecked}
            onDeleteRule={store.deleteRule}
            onOpenAddRule={() => setAddRuleOpen(true)}
            onOpenPaydayFlow={() => setPaydayFlowOpen(true)}
            onOpenSinkingFunds={() => setSinkingOpen(true)}
            onOpenWindfall={() => setWindfallOpen(true)}
            onOpenScience={setScienceModalId}
          />
        )}

        {activeTab === 'growth' && (
          <GrowthTab
            profile={state.profile}
            currentNetWorth={snapshot.netWorth}
            monthlyNeeds={snapshot.needsBudget}
            simulator={state.simulator}
            coolingBox={state.coolingBox}
            activeSection={growthSection}
            onChangeSection={setGrowthSection}
            onUpdateSimulator={store.updateSimulator}
            onOpenSmallHabit={() => setSmallHabitOpen(true)}
            onOpenAddCooling={() => setAddCoolingOpen(true)}
            onResolveCooling={(id, resolution, options) => {
              store.resolveCoolingItem(id, resolution, options);
              if (resolution === 'skipped' && options?.transferToSavings) {
                showToast('Đã chuyển vào Tích luỹ và cộng vào Tài sản ròng.');
              } else if (resolution === 'skipped') {
                showToast('Đã cộng vào bảng Tiền đã giữ lại được.');
              } else if (options?.logExpense) {
                showToast('Đã ghi nhận khoản mua vào Hưởng thụ.');
              }
            }}
            onDeleteCooling={store.deleteCoolingItem}
            onOpenScience={setScienceModalId}
          />
        )}

        {activeTab === 'playbook' && (
          <PlaybookTab
            profile={state.profile}
            budget={state.budget}
            rules={state.rules}
            onOpenScience={setScienceModalId}
            onCardAction={handlePlaybookAction}
            onOpenScenario={setActiveScenario}
          />
        )}
      </main>

      {/* Thumb-Zone Floating Quick-Add Button */}
      {(activeTab === 'overview' || activeTab === 'allocation') && (
        <div className="fab-position pointer-events-none fixed left-1/2 z-20 flex w-full max-w-[440px] -translate-x-1/2 justify-end px-4">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="ios-press pointer-events-auto inline-flex h-12 items-center gap-1.5 rounded-full bg-[#111315] px-4 text-[14px] font-medium text-white shadow-[0_6px_20px_rgba(17,19,21,0.18)]"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Ghi chi
          </button>
        </div>
      )}

      {/* Calm Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 z-40 w-[calc(100%-32px)] max-w-[408px] -translate-x-1/2 rounded-[12px] bg-[#111315] px-4 py-2.5 text-center text-[13px] font-medium text-white shadow-[0_8px_24px_rgba(17,19,21,0.18)]"
          style={{ bottom: 'calc(132px + env(safe-area-inset-bottom))' }}
        >
          {toast}
        </div>
      )}

      {/* iOS Frosted Glass Bottom Tab Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onSelect={setActiveTab}
        waitingBadge={waitingCoolingCount}
      />

      {/* Sheets & Modals */}
      <QuickExpenseSheet
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        profile={state.profile}
        onAddTransaction={(amount, category, note) => {
          store.addTransaction(amount, category, note);
          showToast(
            category === 'savings'
              ? `Đã ghi tích luỹ ${formatVND(amount)}.`
              : `Đã ghi chi ${formatVND(amount)}.`
          );
        }}
        onSendToCoolingBox={(name, price, note) => {
          store.addCoolingItem(name, price, note, 'discount_fomo');
          setGrowthSection('cooling');
          setActiveTab('growth');
          showToast('Đã đưa món đồ vào Hộp chờ 48 giờ.');
        }}
        onOpenScience={setScienceModalId}
      />

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profile={state.profile}
        summaryText={summaryText}
        pwaVersion={pwa.versionShort}
        pwaAutoUpdate={pwa.autoUpdate}
        pwaStatus={pwa.status}
        onToggleAutoUpdate={pwa.setAutoUpdate}
        onCheckUpdate={pwa.checkForUpdates}
        onApplyUpdate={pwa.applyUpdate}
        onSaveProfile={(patch) => {
          store.updateProfile(patch);
          showToast('Đã cập nhật hồ sơ tài chính.');
        }}
        onExportJson={() => {
          store.exportJson();
          showToast('Đã tải xuống tệp sao lưu JSON.');
        }}
        onImportJson={store.importJson}
        onResetDefault={() => {
          store.resetToDefault();
          showToast('Đã khôi phục dữ liệu mẫu (25tr / 15tr).');
        }}
      />

      <SafeToSpendDetailSheet
        open={safeDetailOpen}
        onClose={() => setSafeDetailOpen(false)}
        snapshot={snapshot}
        allTransactions={state.transactions}
        onDeleteTransaction={store.deleteTransaction}
      />

      <EmergencyLiquiditySheet
        open={liquidityOpen}
        onClose={() => setLiquidityOpen(false)}
        profile={state.profile}
        emergencyCurrent={snapshot.emergencyCurrent}
        monthlyNeeds={snapshot.needsBudget}
        onOpenScience={setScienceModalId}
      />

      <WeeklyReviewSheet
        open={weeklyReviewOpen}
        onClose={() => setWeeklyReviewOpen(false)}
        transactions={state.transactions}
        monthlySpendable={snapshot.monthlySpendable}
        weeklyReviews={state.weeklyReviews}
        now={now}
        onSaveReview={(entry) => {
          store.addWeeklyReview(entry);
          showToast('Đã lưu kiểm tra cuối tuần.');
        }}
        onOpenScience={setScienceModalId}
      />

      <PaydayFlowSheet
        open={paydayFlowOpen}
        onClose={() => setPaydayFlowOpen(false)}
        profile={state.profile}
        budget={state.budget}
        sinkingFunds={state.sinkingFunds}
        monthKey={snapshot.monthKey}
        alreadyCompleted={paydayDoneThisMonth}
        now={now}
        onComplete={(mk, savingsAmount) => {
          store.completePaydayFlow(mk, savingsAmount);
          showToast(
            savingsAmount > 0
              ? `Đã ghi nhận tích luỹ ${formatVND(savingsAmount)} kỳ lương này.`
              : 'Đã đánh dấu hoàn thành quy trình ngày lương.'
          );
        }}
        onOpenScience={setScienceModalId}
      />

      <SinkingFundsSheet
        open={sinkingOpen}
        onClose={() => setSinkingOpen(false)}
        sinkingFunds={state.sinkingFunds}
        now={now}
        onAddFund={(input) => {
          store.addSinkingFund(input);
          showToast('Đã tạo quỹ chi tiêu không đều mới.');
        }}
        onContribute={(id, amount, logAsSavings) => {
          store.contributeSinkingFund(id, amount, logAsSavings);
          showToast(`Đã góp ${formatVND(amount)} vào quỹ.`);
        }}
        onDeleteFund={store.deleteSinkingFund}
        onOpenScience={setScienceModalId}
      />

      <WindfallAllocatorSheet
        open={windfallOpen}
        onClose={() => setWindfallOpen(false)}
        defaultBonusAmount={state.profile.monthlyIncome}
        onApply={(input) => {
          store.applyWindfall(input);
          showToast(
            `Đã ghi nhận ${formatVND(input.investAmount + input.reserveAmount)} vào Tích luỹ.`
          );
        }}
        onOpenScience={setScienceModalId}
      />

      <SmallHabitSheet
        open={smallHabitOpen}
        onClose={() => setSmallHabitOpen(false)}
        profile={state.profile}
        onOpenScience={setScienceModalId}
      />

      <ScenarioChecklistSheet
        scenario={activeScenario}
        onClose={() => setActiveScenario(null)}
        onOpenScience={setScienceModalId}
      />

      <AddRuleSheet
        open={addRuleOpen}
        onClose={() => setAddRuleOpen(false)}
        onAddRule={(input) => {
          store.addRule(input);
          showToast('Đã thêm quy tắc hành vi mới.');
        }}
      />

      <AddCoolingItemSheet
        open={addCoolingOpen}
        onClose={() => setAddCoolingOpen(false)}
        profile={state.profile}
        onAddItem={(name, price, note, trigger) => {
          store.addCoolingItem(name, price, note, trigger);
          showToast('Đã bắt đầu đếm ngược 48 giờ.');
        }}
      />

      <ScienceDetailSheet
        scienceId={scienceModalId}
        onClose={() => setScienceModalId(null)}
      />
    </div>
  );
}
