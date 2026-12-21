import { useCallback, useEffect, useState } from 'react';
import { MICRO_ACTIONS } from '../data/science';
import {
  rebalanceBudget,
  rebalanceCapitalSplit,
  scaleCapitalSplit,
} from '../lib/finance';
import { getDateKey } from '../lib/format';
import type {
  AppState,
  BudgetMode,
  CapitalSplit,
  CoolingItem,
  ExpenseCategory,
  IfThenRule,
  ImpulseTrigger,
  ScienceId,
  SimulatorConfig,
  SinkingFund,
  Transaction,
  UserProfile,
  WeeklyReviewEntry,
} from '../types/finance';

const STORAGE_KEY_V2 = 'vung_finance_state_v2';
const STORAGE_KEY_V1 = 'vung_finance_state_v1';

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function buildPastDateInCurrentMonth(daysAgo: number, now: Date): string {
  const targetDay = Math.max(1, now.getDate() - daysAgo);
  const d = new Date(now.getFullYear(), now.getMonth(), targetDay, 10, 30, 0, 0);
  return d.toISOString();
}

function buildPrevMonthDate(day: number, now: Date): string {
  const prevMonthLast = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  const safeDay = Math.min(day, prevMonthLast);
  return new Date(now.getFullYear(), now.getMonth() - 1, safeDay, 11, 15, 0, 0).toISOString();
}

function offsetMonthKey(monthsAhead: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1);
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  return `${y}-${m}`;
}

export function createDefaultSinkingFunds(now: Date = new Date()): SinkingFund[] {
  const curMonth = now.getMonth() + 1;
  const tetYear = curMonth <= 1 ? now.getFullYear() : now.getFullYear() + 1;
  const monthsToTet = (tetYear - now.getFullYear()) * 12 + (2 - curMonth);
  const tetTarget = monthsToTet < 2 ? `${now.getFullYear() + 1}-02` : `${tetYear}-02`;

  return [
    {
      id: 'sf_tet',
      name: 'Tết Nguyên Đán',
      targetAmount: 8_000_000,
      savedAmount: 2_000_000,
      targetDate: tetTarget,
      note: 'Quà gia đình, di chuyển, lì xì',
    },
    {
      id: 'sf_vehicle',
      name: 'Bảo dưỡng xe & Bảo hiểm',
      targetAmount: 2_400_000,
      savedAmount: 600_000,
      targetDate: offsetMonthKey(6, now),
      note: 'Thay nhớt, lốp, bảo hiểm bắt buộc',
    },
    {
      id: 'sf_health',
      name: 'Khám sức khoẻ định kỳ',
      targetAmount: 2_000_000,
      savedAmount: 500_000,
      targetDate: offsetMonthKey(5, now),
      note: 'Kiểm tra tổng quát hằng năm',
    },
    {
      id: 'sf_device',
      name: 'Nâng cấp thiết bị (3 năm)',
      targetAmount: 18_000_000,
      savedAmount: 3_000_000,
      targetDate: offsetMonthKey(24, now),
      note: 'Laptop hoặc điện thoại phục vụ công việc',
    },
  ];
}

export function createDefaultState(now: Date = new Date()): AppState {
  const waitCreated = new Date(now.getTime() - 17 * 60 * 60 * 1000).toISOString();
  const skipCreated = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const skipResolved = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString();

  return {
    version: 2,
    profile: {
      initialCapital: 25_000_000,
      monthlyIncome: 15_000_000,
      payday: 5,
      workHoursPerMonth: 176,
      emergencyTargetMonths: 6,
    },
    capitalSplit: {
      emergency: 18_000_000,
      invest: 5_000_000,
      skill: 2_000_000,
    },
    budget: {
      mode: '50_30_20',
      needsPct: 50,
      wantsPct: 30,
      savingsPct: 20,
    },
    transactions: [
      {
        id: 'tx_rent',
        amount: 4_200_000,
        category: 'needs',
        note: 'Tiền phòng & tiện ích tháng này',
        createdAt: buildPastDateInCurrentMonth(15, now),
      },
      {
        id: 'tx_food',
        amount: 1_450_000,
        category: 'needs',
        note: 'Thực phẩm & đi lại',
        createdAt: buildPastDateInCurrentMonth(8, now),
      },
      {
        id: 'tx_book',
        amount: 210_000,
        category: 'wants',
        note: 'Sách chuyên môn',
        createdAt: buildPastDateInCurrentMonth(4, now),
      },
      {
        id: 'tx_coffee',
        amount: 145_000,
        category: 'wants',
        note: 'Cà phê cùng đồng nghiệp',
        createdAt: buildPastDateInCurrentMonth(1, now),
      },
      {
        id: 'tx_prev_rent',
        amount: 4_200_000,
        category: 'needs',
        note: 'Tiền phòng & tiện ích tháng trước',
        createdAt: buildPrevMonthDate(6, now),
      },
      {
        id: 'tx_prev_save',
        amount: 3_000_000,
        category: 'savings',
        note: 'Trích tự động ngày lương',
        createdAt: buildPrevMonthDate(5, now),
      },
    ],
    rules: [
      {
        id: 'rule_payday_save',
        trigger: 'Lương về ngày mùng 5',
        action: 'Chuyển ngay 3.000.000 ₫ vào tài khoản tích luỹ trước khi mở app mua sắm',
        enabled: true,
        checkedThisMonth: true,
        isPaydayStep: true,
        scienceId: 'save_more_tomorrow',
      },
      {
        id: 'rule_mental_split',
        trigger: 'Sau khi trích tích luỹ xong',
        action: 'Tách 7.500.000 ₫ thiết yếu vào tài khoản chi cố định để không tiêu lấn',
        enabled: true,
        checkedThisMonth: false,
        isPaydayStep: true,
        scienceId: 'mental_accounting',
      },
      {
        id: 'rule_48h_pause',
        trigger: 'Muốn mua món hưởng thụ trên 500.000 ₫',
        action: 'Đưa vào Hộp chờ 48 giờ và quy đổi sang số giờ làm việc trước khi thanh toán',
        enabled: true,
        checkedThisMonth: false,
        isPaydayStep: false,
        scienceId: 'pain_of_paying',
      },
      {
        id: 'rule_raise_smt',
        trigger: 'Khi được tăng lương hoặc nhận thưởng',
        action: 'Nâng tỷ lệ tiết kiệm tự động thêm 2–3% trước khi nâng mức chi tiêu',
        enabled: true,
        checkedThisMonth: false,
        isPaydayStep: false,
        scienceId: 'implementation_intentions',
      },
    ],
    coolingBox: [
      {
        id: 'cool_headphone',
        name: 'Tai nghe chống ồn không dây',
        price: 2_490_000,
        note: 'Định mua đợt giảm giá cuối tháng',
        createdAt: waitCreated,
        status: 'waiting',
        trigger: 'discount_fomo',
      },
      {
        id: 'cool_keyboard',
        name: 'Bàn phím cơ phiên bản giới hạn',
        price: 1_850_000,
        note: 'Bàn phím hiện tại vẫn dùng tốt',
        createdAt: skipCreated,
        status: 'skipped',
        resolvedAt: skipResolved,
        trigger: 'peer_pressure',
      },
    ],
    microAction: {
      index: 0,
      completedDates: {},
    },
    simulator: {
      initialInvest: 5_000_000,
      monthlyContribution: 3_000_000,
      years: 10,
      escalationPct: 2,
      scenario: 'balanced',
      adjustInflation: false,
      includeBonus13th: false,
    },
    sinkingFunds: createDefaultSinkingFunds(now),
    weeklyReviews: [],
    paydayLogs: {},
  };
}

function isValidNumber(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

function hasValidCoreFields(s: Record<string, unknown>): boolean {
  if (!s.profile || typeof s.profile !== 'object') return false;
  if (!s.capitalSplit || typeof s.capitalSplit !== 'object') return false;
  if (!s.budget || typeof s.budget !== 'object') return false;
  if (!Array.isArray(s.transactions)) return false;
  if (!Array.isArray(s.rules)) return false;
  if (!Array.isArray(s.coolingBox)) return false;
  if (!s.simulator || typeof s.simulator !== 'object') return false;
  if (!s.microAction || typeof s.microAction !== 'object') return false;

  const p = s.profile as Record<string, unknown>;
  if (!isValidNumber(p.initialCapital) || !isValidNumber(p.monthlyIncome)) return false;
  const b = s.budget as Record<string, unknown>;
  if (!isValidNumber(b.needsPct) || !isValidNumber(b.wantsPct) || !isValidNumber(b.savingsPct)) {
    return false;
  }
  const c = s.capitalSplit as Record<string, unknown>;
  if (!isValidNumber(c.emergency) || !isValidNumber(c.invest) || !isValidNumber(c.skill)) {
    return false;
  }
  return true;
}

export function migrateState(candidate: unknown, now: Date = new Date()): AppState | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const s = candidate as Record<string, unknown>;
  if (s.version !== 1 && s.version !== 2) return null;
  if (!hasValidCoreFields(s)) return null;

  const simRaw = s.simulator as SimulatorConfig;
  const normalizedSinkingFunds = Array.isArray(s.sinkingFunds)
    ? (s.sinkingFunds as SinkingFund[])
    : createDefaultSinkingFunds(now);
  const normalizedReviews = Array.isArray(s.weeklyReviews)
    ? (s.weeklyReviews as WeeklyReviewEntry[])
    : [];
  const normalizedPaydayLogs =
    s.paydayLogs && typeof s.paydayLogs === 'object' && !Array.isArray(s.paydayLogs)
      ? (s.paydayLogs as Record<string, boolean>)
      : {};

  return {
    version: 2,
    profile: s.profile as UserProfile,
    capitalSplit: s.capitalSplit as CapitalSplit,
    budget: s.budget as AppState['budget'],
    transactions: s.transactions as Transaction[],
    rules: s.rules as IfThenRule[],
    coolingBox: s.coolingBox as CoolingItem[],
    microAction: s.microAction as AppState['microAction'],
    simulator: {
      ...simRaw,
      includeBonus13th: Boolean(simRaw.includeBonus13th),
    },
    sinkingFunds: normalizedSinkingFunds,
    weeklyReviews: normalizedReviews,
    paydayLogs: normalizedPaydayLogs,
  };
}

function loadInitialState(): AppState {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const migrated = migrateState(JSON.parse(rawV2));
      if (migrated) return migrated;
    }
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = migrateState(JSON.parse(rawV1));
      if (migrated) return migrated;
    }
    return createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function useFinanceStore() {
  const [state, setState] = useState<AppState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or unavailable; ignore gracefully.
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => {
      const nextProfile: UserProfile = {
        ...prev.profile,
        ...patch,
        initialCapital: Math.max(0, Math.round(patch.initialCapital ?? prev.profile.initialCapital)),
        monthlyIncome: Math.max(0, Math.round(patch.monthlyIncome ?? prev.profile.monthlyIncome)),
        payday: Math.min(28, Math.max(1, Math.round(patch.payday ?? prev.profile.payday))),
        workHoursPerMonth: Math.max(
          40,
          Math.min(320, Math.round(patch.workHoursPerMonth ?? prev.profile.workHoursPerMonth))
        ),
        emergencyTargetMonths:
          patch.emergencyTargetMonths === 3 ||
          patch.emergencyTargetMonths === 4 ||
          patch.emergencyTargetMonths === 6
            ? patch.emergencyTargetMonths
            : prev.profile.emergencyTargetMonths,
      };

      const capitalChanged = nextProfile.initialCapital !== prev.profile.initialCapital;
      const nextCapitalSplit = capitalChanged
        ? scaleCapitalSplit(prev.capitalSplit, nextProfile.initialCapital)
        : prev.capitalSplit;

      const incomeChanged = nextProfile.monthlyIncome !== prev.profile.monthlyIncome;
      const nextSim = { ...prev.simulator };
      if (capitalChanged) {
        nextSim.initialInvest = nextCapitalSplit.invest;
      }
      if (incomeChanged) {
        nextSim.monthlyContribution = Math.round(
          (nextProfile.monthlyIncome * prev.budget.savingsPct) / 100
        );
      }

      return {
        ...prev,
        profile: nextProfile,
        capitalSplit: nextCapitalSplit,
        simulator: nextSim,
      };
    });
  }, []);

  const updateCapitalSplit = useCallback((key: keyof CapitalSplit, value: number) => {
    setState((prev) => {
      const nextSplit = rebalanceCapitalSplit(
        prev.profile.initialCapital,
        key,
        value,
        prev.capitalSplit
      );
      return {
        ...prev,
        capitalSplit: nextSplit,
        simulator: {
          ...prev.simulator,
          initialInvest: nextSplit.invest,
        },
      };
    });
  }, []);

  const resetCapitalSplit = useCallback(() => {
    setState((prev) => {
      const total = prev.profile.initialCapital;
      const emergency = Math.round(total * 0.72);
      const invest = Math.round(total * 0.2);
      const skill = Math.max(0, total - emergency - invest);
      return {
        ...prev,
        capitalSplit: { emergency, invest, skill },
        simulator: {
          ...prev.simulator,
          initialInvest: invest,
        },
      };
    });
  }, []);

  const setBudgetMode = useCallback((mode: BudgetMode) => {
    setState((prev) => {
      let nextBudget = prev.budget;
      if (mode === '50_30_20') {
        nextBudget = { mode, needsPct: 50, wantsPct: 30, savingsPct: 20 };
      } else if (mode === '50_20_30') {
        nextBudget = { mode, needsPct: 50, wantsPct: 20, savingsPct: 30 };
      } else {
        nextBudget = { ...prev.budget, mode: 'custom' };
      }
      return {
        ...prev,
        budget: nextBudget,
        simulator:
          mode === 'custom'
            ? prev.simulator
            : {
                ...prev.simulator,
                monthlyContribution: Math.round(
                  (prev.profile.monthlyIncome * nextBudget.savingsPct) / 100
                ),
              },
      };
    });
  }, []);

  const updateBudgetPct = useCallback(
    (key: 'needsPct' | 'wantsPct' | 'savingsPct', value: number) => {
      setState((prev) => ({
        ...prev,
        budget: rebalanceBudget(key, value, prev.budget),
      }));
    },
    []
  );

  const addTransaction = useCallback((amount: number, category: ExpenseCategory, note: string) => {
    const cleanAmount = Math.max(0, Math.round(amount));
    if (cleanAmount <= 0) return;
    const tx: Transaction = {
      id: createId('tx'),
      amount: cleanAmount,
      category,
      note:
        note.trim() ||
        (category === 'needs'
          ? 'Chi tiêu thiết yếu'
          : category === 'wants'
            ? 'Chi tiêu hưởng thụ'
            : 'Chuyển tích luỹ'),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  }, []);

  const toggleRuleEnabled = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  }, []);

  const toggleRuleChecked = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.id === id ? { ...r, checkedThisMonth: !r.checkedThisMonth } : r
      ),
    }));
  }, []);

  const addRule = useCallback(
    (input: {
      trigger: string;
      action: string;
      isPaydayStep: boolean;
      scienceId?: ScienceId;
      playbookCardId?: string;
    }) => {
      const rule: IfThenRule = {
        id: createId('rule'),
        trigger: input.trigger.trim(),
        action: input.action.trim(),
        enabled: true,
        checkedThisMonth: false,
        isPaydayStep: input.isPaydayStep,
        scienceId: input.scienceId,
        isCustom: true,
        playbookCardId: input.playbookCardId,
      };
      setState((prev) => {
        if (
          input.playbookCardId &&
          prev.rules.some((r) => r.playbookCardId === input.playbookCardId)
        ) {
          return prev;
        }
        return {
          ...prev,
          rules: [...prev.rules, rule],
        };
      });
    },
    []
  );

  const deleteRule = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== id),
    }));
  }, []);

  const addCoolingItem = useCallback(
    (name: string, price: number, note?: string, trigger?: ImpulseTrigger) => {
      const cleanPrice = Math.max(0, Math.round(price));
      if (!name.trim() || cleanPrice <= 0) return;
      const item: CoolingItem = {
        id: createId('cool'),
        name: name.trim(),
        price: cleanPrice,
        note: note?.trim() || undefined,
        createdAt: new Date().toISOString(),
        status: 'waiting',
        trigger,
      };
      setState((prev) => ({
        ...prev,
        coolingBox: [item, ...prev.coolingBox],
      }));
    },
    []
  );

  const resolveCoolingItem = useCallback(
    (
      id: string,
      resolution: 'skipped' | 'bought',
      options?: { logExpense?: boolean; transferToSavings?: boolean }
    ) => {
      setState((prev) => {
        const target = prev.coolingBox.find((item) => item.id === id);
        if (!target) return prev;

        const transferred = resolution === 'skipped' && Boolean(options?.transferToSavings);
        const nextCooling = prev.coolingBox.map((item) =>
          item.id === id
            ? {
                ...item,
                status: resolution,
                resolvedAt: new Date().toISOString(),
                transferredToSavings: transferred || item.transferredToSavings,
              }
            : item
        );

        let nextTransactions = prev.transactions;
        if (resolution === 'bought' && options?.logExpense) {
          nextTransactions = [
            {
              id: createId('tx'),
              amount: target.price,
              category: 'wants',
              note: `${target.name} (sau Hộp chờ 48h)`,
              createdAt: new Date().toISOString(),
            },
            ...prev.transactions,
          ];
        } else if (transferred) {
          nextTransactions = [
            {
              id: createId('tx'),
              amount: target.price,
              category: 'savings',
              note: `Chuyển từ Hộp chờ 48h: ${target.name}`,
              createdAt: new Date().toISOString(),
            },
            ...prev.transactions,
          ];
        }

        return {
          ...prev,
          coolingBox: nextCooling,
          transactions: nextTransactions,
        };
      });
    },
    []
  );

  const deleteCoolingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      coolingBox: prev.coolingBox.filter((item) => item.id !== id),
    }));
  }, []);

  const toggleMicroActionToday = useCallback((todayKey: string) => {
    setState((prev) => {
      const current = Boolean(prev.microAction.completedDates[todayKey]);
      return {
        ...prev,
        microAction: {
          ...prev.microAction,
          completedDates: {
            ...prev.microAction.completedDates,
            [todayKey]: !current,
          },
        },
      };
    });
  }, []);

  const nextMicroAction = useCallback((todayKey: string) => {
    setState((prev) => {
      const nextCompleted = { ...prev.microAction.completedDates };
      delete nextCompleted[todayKey];
      return {
        ...prev,
        microAction: {
          index: (prev.microAction.index + 1) % MICRO_ACTIONS.length,
          completedDates: nextCompleted,
        },
      };
    });
  }, []);

  const updateSimulator = useCallback((patch: Partial<SimulatorConfig>) => {
    setState((prev) => ({
      ...prev,
      simulator: {
        ...prev.simulator,
        ...patch,
      },
    }));
  }, []);

  const addWeeklyReview = useCallback(
    (entry: Omit<WeeklyReviewEntry, 'id' | 'createdAt'>) => {
      const review: WeeklyReviewEntry = {
        ...entry,
        id: createId('wr'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        weeklyReviews: [review, ...prev.weeklyReviews].slice(0, 24),
      }));
    },
    []
  );

  const addSinkingFund = useCallback((input: Omit<SinkingFund, 'id'>) => {
    const targetAmount = Math.max(0, Math.round(input.targetAmount));
    const savedAmount = Math.max(0, Math.min(targetAmount, Math.round(input.savedAmount)));
    if (!input.name.trim() || targetAmount <= 0) return;
    const fund: SinkingFund = {
      id: createId('sf'),
      name: input.name.trim(),
      targetAmount,
      savedAmount,
      targetDate: input.targetDate,
      note: input.note?.trim() || undefined,
    };
    setState((prev) => ({
      ...prev,
      sinkingFunds: [...prev.sinkingFunds, fund],
    }));
  }, []);

  const contributeSinkingFund = useCallback(
    (id: string, amount: number, logAsSavings: boolean) => {
      const clean = Math.max(0, Math.round(amount));
      if (clean <= 0) return;
      setState((prev) => {
        const target = prev.sinkingFunds.find((f) => f.id === id);
        if (!target) return prev;
        const nextFunds = prev.sinkingFunds.map((f) =>
          f.id === id
            ? { ...f, savedAmount: Math.min(f.targetAmount, f.savedAmount + clean) }
            : f
        );
        const nextTx = logAsSavings
          ? [
              {
                id: createId('tx'),
                amount: clean,
                category: 'savings' as const,
                note: `Góp quỹ: ${target.name}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.transactions,
            ]
          : prev.transactions;
        return {
          ...prev,
          sinkingFunds: nextFunds,
          transactions: nextTx,
        };
      });
    },
    []
  );

  const deleteSinkingFund = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sinkingFunds: prev.sinkingFunds.filter((f) => f.id !== id),
    }));
  }, []);

  const applyWindfall = useCallback(
    (input: {
      totalAmount: number;
      investAmount: number;
      reserveAmount: number;
      note: string;
    }) => {
      const savedPortion = Math.max(0, Math.round(input.investAmount + input.reserveAmount));
      if (savedPortion <= 0) return;
      const tx: Transaction = {
        id: createId('tx'),
        amount: savedPortion,
        category: 'savings',
        note: input.note.trim() || 'Phân bổ thưởng đột xuất',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        transactions: [tx, ...prev.transactions],
      }));
    },
    []
  );

  const completePaydayFlow = useCallback((monthKey: string, logSavingsAmount: number) => {
    const clean = Math.max(0, Math.round(logSavingsAmount));
    const [year, month] = monthKey.split('-');
    setState((prev) => {
      const nextRules = prev.rules.map((r) =>
        r.isPaydayStep && r.enabled ? { ...r, checkedThisMonth: true } : r
      );
      const nextTx =
        clean > 0
          ? [
              {
                id: createId('tx'),
                amount: clean,
                category: 'savings' as const,
                note: `Trích tự động ngày lương ${month}/${year}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.transactions,
            ]
          : prev.transactions;
      return {
        ...prev,
        rules: nextRules,
        transactions: nextTx,
        paydayLogs: {
          ...prev.paydayLogs,
          [monthKey]: true,
        },
      };
    });
  }, []);

  const exportJson = useCallback(() => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vung-tai-chinh-v2-${getDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback((rawText: string): { ok: boolean; error?: string } => {
    try {
      const parsed: unknown = JSON.parse(rawText);
      const migrated = migrateState(parsed);
      if (!migrated) {
        return {
          ok: false,
          error: 'Cấu trúc tệp JSON không hợp lệ hoặc không đúng định dạng sao lưu của Vững.',
        };
      }
      setState(migrated);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại tệp.' };
    }
  }, []);

  const resetToDefault = useCallback(() => {
    setState(createDefaultState(new Date()));
  }, []);

  return {
    state,
    updateProfile,
    updateCapitalSplit,
    resetCapitalSplit,
    setBudgetMode,
    updateBudgetPct,
    addTransaction,
    deleteTransaction,
    toggleRuleEnabled,
    toggleRuleChecked,
    addRule,
    deleteRule,
    addCoolingItem,
    resolveCoolingItem,
    deleteCoolingItem,
    toggleMicroActionToday,
    nextMicroAction,
    updateSimulator,
    addWeeklyReview,
    addSinkingFund,
    contributeSinkingFund,
    deleteSinkingFund,
    applyWindfall,
    completePaydayFlow,
    exportJson,
    importJson,
    resetToDefault,
  };
}
