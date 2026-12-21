import type {
  BudgetConfig,
  CapitalSplit,
  CoolingItem,
  ImpulseTrigger,
  ReturnScenario,
  SimulatorConfig,
  SinkingFund,
  Transaction,
  UserProfile,
} from '../types/finance';
import { formatVND, getDateKey, getMonthKey } from './format';

export const IMPULSE_TRIGGER_META: Record<
  ImpulseTrigger,
  { label: string; shortLabel: string }
> = {
  discount_fomo: { label: 'Thấy giảm giá / Flash sale', shortLabel: 'Giảm giá' },
  peer_pressure: { label: 'Áp lực đồng trang lứa', shortLabel: 'So sánh' },
  fatigue_emotion: { label: 'Cảm xúc mệt mỏi', shortLabel: 'Cảm xúc' },
  genuine_upgrade: { label: 'Nhu cầu nâng cấp thật', shortLabel: 'Nâng cấp' },
};

export const SCENARIO_RATES: Record<ReturnScenario, { label: string; rate: number; desc: string }> = {
  conservative: { label: 'Thận trọng', rate: 0.055, desc: '5,5%/năm' },
  balanced: { label: 'Cân bằng', rate: 0.08, desc: '8%/năm' },
  growth: { label: 'Tăng trưởng', rate: 0.105, desc: '10,5%/năm' },
};

export const FIXED_SAVINGS_RATE = 0.045;
export const DEFAULT_INFLATION_RATE = 0.035;
export const COOLING_OFF_MS = 48 * 60 * 60 * 1000;
export const COOLING_OFF_THRESHOLD = 500_000;

// 2026 Vietnam statutory defaults (editable by user in Settings)
export const DEFAULT_SELF_DEDUCTION_2026 = 15_500_000;
export const DEFAULT_DEPENDENT_DEDUCTION_2026 = 6_200_000;
export const BHXH_BHYT_CAP_2026 = 50_600_000; // 20 x 2.530.000 ₫ reference level
export const BHTN_CAP_2026 = 99_200_000;

export function calculateHourlyWage(monthlyIncome: number, workHoursPerMonth: number): number {
  const safeHours = Math.max(1, workHoursPerMonth || 176);
  return Math.max(0, monthlyIncome) / safeHours;
}

export function calculateWorkHours(
  amount: number,
  monthlyIncome: number,
  workHoursPerMonth: number
): number {
  const hourly = calculateHourlyWage(monthlyIncome, workHoursPerMonth);
  if (hourly <= 0) return 0;
  return Math.max(0, amount) / hourly;
}

export function calculateFutureValue(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || years <= 0) return Math.max(0, principal);
  return principal * Math.pow(1 + annualRate, years);
}

export function calculateRunwayMonths(totalAssets: number, monthlyNeeds: number): number {
  const safeNeeds = Math.max(1, monthlyNeeds);
  return Math.max(0, totalAssets) / safeNeeds;
}

export type HabitFrequency = 'daily' | 'weekly' | 'monthly';

export interface SmallHabitResult {
  annualCost: number;
  monthlyEquivalent: number;
  future10y: number;
  annualWorkHours: number;
}

export function calculateSmallHabitCost(
  amount: number,
  frequency: HabitFrequency,
  monthlyIncome: number,
  workHoursPerMonth: number
): SmallHabitResult {
  const clean = Math.max(0, amount);
  const multiplier = frequency === 'daily' ? 365 : frequency === 'weekly' ? 52 : 12;
  const annualCost = Math.round(clean * multiplier);
  const monthlyEquivalent = annualCost / 12;
  const monthlyRate = Math.pow(1.08, 1 / 12) - 1;
  const future10y =
    monthlyEquivalent > 0
      ? Math.round(monthlyEquivalent * ((Math.pow(1 + monthlyRate, 120) - 1) / monthlyRate))
      : 0;
  const annualWorkHours = calculateWorkHours(annualCost, monthlyIncome, workHoursPerMonth);

  return {
    annualCost,
    monthlyEquivalent: Math.round(monthlyEquivalent),
    future10y,
    annualWorkHours,
  };
}

export function calculateMonthlyBuckets(monthlyIncome: number, budget: BudgetConfig) {
  const income = Math.max(0, monthlyIncome);
  const needs = Math.round((income * budget.needsPct) / 100);
  const wants = Math.round((income * budget.wantsPct) / 100);
  const savings = Math.max(0, income - needs - wants);
  return { needs, wants, savings };
}

export interface FinancialSnapshot {
  monthKey: string;
  monthlyIncome: number;
  needsBudget: number;
  wantsBudget: number;
  savingsBudget: number;
  monthlySpendable: number;
  spentNeeds: number;
  spentWants: number;
  loggedSavings: number;
  spentThisMonth: number;
  spentToday: number;
  remainingMonthly: number;
  wantsRemaining: number;
  remainingDaysInMonth: number;
  daysLeftInWeek: number;
  safeToday: number;
  safeThisWeek: number;
  netWorth: number;
  emergencyCurrent: number;
  emergencyTargetMin: number;
  emergencyTargetMax: number;
  emergencyProgressPct: number;
  emergencyMonthsCovered: number;
  currentMonthTransactions: Transaction[];
}

export function calculateSafeToSpend(
  profile: UserProfile,
  budget: BudgetConfig,
  capitalSplit: CapitalSplit,
  transactions: Transaction[],
  now: Date
): FinancialSnapshot {
  const monthKey = getMonthKey(now);
  const todayKey = getDateKey(now);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayOfMonth = now.getDate();
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat

  const buckets = calculateMonthlyBuckets(profile.monthlyIncome, budget);
  const monthlySpendable = buckets.needs + buckets.wants;

  const currentMonthTransactions = transactions
    .filter((tx) => {
      const d = new Date(tx.createdAt);
      return !Number.isNaN(d.getTime()) && getMonthKey(d) === monthKey;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let spentNeeds = 0;
  let spentWants = 0;
  let loggedSavings = 0;
  let spentToday = 0;

  for (const tx of currentMonthTransactions) {
    const txDateKey = getDateKey(new Date(tx.createdAt));
    if (tx.category === 'needs') {
      spentNeeds += tx.amount;
      if (txDateKey === todayKey) spentToday += tx.amount;
    } else if (tx.category === 'wants') {
      spentWants += tx.amount;
      if (txDateKey === todayKey) spentToday += tx.amount;
    } else if (tx.category === 'savings') {
      loggedSavings += tx.amount;
    }
  }

  const spentThisMonth = spentNeeds + spentWants;
  const remainingMonthly = monthlySpendable - spentThisMonth;
  const wantsRemaining = buckets.wants - spentWants;

  const remainingDaysInMonth = Math.max(1, daysInMonth - dayOfMonth + 1);
  const remainingBeforeToday = monthlySpendable - (spentThisMonth - spentToday);
  const dailyBaseline = remainingBeforeToday / remainingDaysInMonth;

  const safeToday = Math.floor(dailyBaseline - spentToday);
  const daysLeftInWeek = Math.max(
    1,
    Math.min(7 - ((dayOfWeek + 6) % 7), remainingDaysInMonth)
  );
  const safeThisWeek = Math.floor(dailyBaseline * daysLeftInWeek - spentToday);

  const overspend = Math.max(0, spentThisMonth - profile.monthlyIncome);
  const netWorth = Math.max(0, profile.initialCapital + loggedSavings - overspend);

  const emergencyCurrent = Math.max(0, capitalSplit.emergency + loggedSavings);
  const safeNeedsMonthly = Math.max(1, buckets.needs || Math.round(profile.monthlyIncome * 0.5) || 1);
  const emergencyTargetMin = buckets.needs * 3;
  const emergencyTargetMax = buckets.needs * profile.emergencyTargetMonths;
  const emergencyProgressPct =
    emergencyTargetMax > 0
      ? Math.min(100, Math.round((emergencyCurrent / emergencyTargetMax) * 100))
      : 0;
  const emergencyMonthsCovered = emergencyCurrent / safeNeedsMonthly;

  return {
    monthKey,
    monthlyIncome: profile.monthlyIncome,
    needsBudget: buckets.needs,
    wantsBudget: buckets.wants,
    savingsBudget: buckets.savings,
    monthlySpendable,
    spentNeeds,
    spentWants,
    loggedSavings,
    spentThisMonth,
    spentToday,
    remainingMonthly,
    wantsRemaining,
    remainingDaysInMonth,
    daysLeftInWeek,
    safeToday,
    safeThisWeek,
    netWorth,
    emergencyCurrent,
    emergencyTargetMin,
    emergencyTargetMax,
    emergencyProgressPct,
    emergencyMonthsCovered,
    currentMonthTransactions,
  };
}

export function rebalanceCapitalSplit(
  total: number,
  changedKey: keyof CapitalSplit,
  newValue: number,
  current: CapitalSplit
): CapitalSplit {
  const safeTotal = Math.max(0, Math.round(total));
  const clamped = Math.max(0, Math.min(safeTotal, Math.round(newValue)));
  const remaining = safeTotal - clamped;

  const keys: Array<keyof CapitalSplit> = ['emergency', 'invest', 'skill'];
  const otherKeys = keys.filter((k) => k !== changedKey) as [keyof CapitalSplit, keyof CapitalSplit];
  const [firstOther, secondOther] = otherKeys;
  const otherSum = current[firstOther] + current[secondOther];

  let valFirst = 0;
  let valSecond = 0;
  if (otherSum <= 0) {
    valFirst = Math.floor(remaining / 2);
    valSecond = remaining - valFirst;
  } else {
    valFirst = Math.round((current[firstOther] / otherSum) * remaining);
    valFirst = Math.max(0, Math.min(remaining, valFirst));
    valSecond = remaining - valFirst;
  }

  return {
    ...current,
    [changedKey]: clamped,
    [firstOther]: valFirst,
    [secondOther]: valSecond,
  };
}

export function scaleCapitalSplit(oldSplit: CapitalSplit, newTotal: number): CapitalSplit {
  const safeTotal = Math.max(0, Math.round(newTotal));
  const oldTotal = oldSplit.emergency + oldSplit.invest + oldSplit.skill;
  if (safeTotal === 0) {
    return { emergency: 0, invest: 0, skill: 0 };
  }
  if (oldTotal <= 0) {
    const emergency = Math.round(safeTotal * 0.72);
    const invest = Math.round(safeTotal * 0.2);
    const skill = safeTotal - emergency - invest;
    return { emergency, invest, skill };
  }
  const invest = Math.round((oldSplit.invest / oldTotal) * safeTotal);
  const skill = Math.round((oldSplit.skill / oldTotal) * safeTotal);
  const emergency = Math.max(0, safeTotal - invest - skill);
  return { emergency, invest, skill };
}

export function rebalanceBudget(
  changedKey: 'needsPct' | 'wantsPct' | 'savingsPct',
  newValue: number,
  current: BudgetConfig
): BudgetConfig {
  const clamped = Math.max(0, Math.min(100, Math.round(newValue)));
  const remaining = 100 - clamped;
  const keys: Array<'needsPct' | 'wantsPct' | 'savingsPct'> = [
    'needsPct',
    'wantsPct',
    'savingsPct',
  ];
  const [firstOther, secondOther] = keys.filter((k) => k !== changedKey);
  const otherSum = current[firstOther] + current[secondOther];

  let valFirst = 0;
  let valSecond = 0;
  if (otherSum <= 0) {
    valFirst = Math.floor(remaining / 2);
    valSecond = remaining - valFirst;
  } else {
    valFirst = Math.round((current[firstOther] / otherSum) * remaining);
    valFirst = Math.max(0, Math.min(remaining, valFirst));
    valSecond = remaining - valFirst;
  }

  return {
    mode: 'custom',
    needsPct: changedKey === 'needsPct' ? clamped : firstOther === 'needsPct' ? valFirst : valSecond,
    wantsPct: changedKey === 'wantsPct' ? clamped : firstOther === 'wantsPct' ? valFirst : valSecond,
    savingsPct:
      changedKey === 'savingsPct' ? clamped : firstOther === 'savingsPct' ? valFirst : valSecond,
  };
}

export interface WindfallSplitPct {
  investPct: number;
  reservePct: number;
  wantsPct: number;
}

export function rebalanceWindfall(
  changedKey: keyof WindfallSplitPct,
  newValue: number,
  current: WindfallSplitPct
): WindfallSplitPct {
  const clamped = Math.max(0, Math.min(100, Math.round(newValue)));
  const remaining = 100 - clamped;
  const keys: Array<keyof WindfallSplitPct> = ['investPct', 'reservePct', 'wantsPct'];
  const [firstOther, secondOther] = keys.filter((k) => k !== changedKey);
  const otherSum = current[firstOther] + current[secondOther];

  let valFirst = 0;
  let valSecond = 0;
  if (otherSum <= 0) {
    valFirst = Math.floor(remaining / 2);
    valSecond = remaining - valFirst;
  } else {
    valFirst = Math.round((current[firstOther] / otherSum) * remaining);
    valFirst = Math.max(0, Math.min(remaining, valFirst));
    valSecond = remaining - valFirst;
  }

  return {
    investPct: changedKey === 'investPct' ? clamped : firstOther === 'investPct' ? valFirst : valSecond,
    reservePct:
      changedKey === 'reservePct' ? clamped : firstOther === 'reservePct' ? valFirst : valSecond,
    wantsPct: changedKey === 'wantsPct' ? clamped : firstOther === 'wantsPct' ? valFirst : valSecond,
  };
}

export interface GrossToNetBreakdown {
  gross: number;
  bhxh: number;
  bhyt: number;
  bhtn: number;
  totalInsurance: number;
  incomeBeforeTax: number;
  totalDeduction: number;
  taxableIncome: number;
  pit: number;
  net: number;
}

export function estimateVietnamGrossToNet(params: {
  gross: number;
  dependents: number;
  selfDeduction?: number;
  dependentDeduction?: number;
}): GrossToNetBreakdown {
  const gross = Math.max(0, Math.round(params.gross));
  const dependents = Math.max(0, Math.round(params.dependents));
  const selfDeduction = Math.max(
    0,
    Math.round(params.selfDeduction ?? DEFAULT_SELF_DEDUCTION_2026)
  );
  const dependentDeduction = Math.max(
    0,
    Math.round(params.dependentDeduction ?? DEFAULT_DEPENDENT_DEDUCTION_2026)
  );

  const bhxh = Math.round(Math.min(gross, BHXH_BHYT_CAP_2026) * 0.08);
  const bhyt = Math.round(Math.min(gross, BHXH_BHYT_CAP_2026) * 0.015);
  const bhtn = Math.round(Math.min(gross, BHTN_CAP_2026) * 0.01);
  const totalInsurance = bhxh + bhyt + bhtn;

  const incomeBeforeTax = Math.max(0, gross - totalInsurance);
  const totalDeduction = selfDeduction + dependents * dependentDeduction;
  const taxableIncome = Math.max(0, incomeBeforeTax - totalDeduction);

  // 2026 5-bracket progressive PIT formula
  let pitRaw = 0;
  if (taxableIncome <= 0) {
    pitRaw = 0;
  } else if (taxableIncome <= 10_000_000) {
    pitRaw = taxableIncome * 0.05;
  } else if (taxableIncome <= 30_000_000) {
    pitRaw = taxableIncome * 0.1 - 500_000;
  } else if (taxableIncome <= 60_000_000) {
    pitRaw = taxableIncome * 0.2 - 3_500_000;
  } else if (taxableIncome <= 100_000_000) {
    pitRaw = taxableIncome * 0.3 - 9_500_000;
  } else {
    pitRaw = taxableIncome * 0.35 - 14_500_000;
  }

  const pit = Math.max(0, Math.round(pitRaw));
  const net = Math.max(0, Math.round(gross - totalInsurance - pit));

  return {
    gross,
    bhxh,
    bhyt,
    bhtn,
    totalInsurance,
    incomeBeforeTax,
    totalDeduction,
    taxableIncome,
    pit,
    net,
  };
}

export interface EmergencyLiquidityBreakdown {
  layer1Target: number;
  layer1Funded: number;
  layer1Pct: number;
  layer2Target: number;
  layer2Funded: number;
  layer2Pct: number;
  suggestedBooks: number;
  bookAmount: number;
}

export function calculateEmergencyLiquidity(
  emergencyCurrent: number,
  monthlyNeeds: number,
  targetMonths: number
): EmergencyLiquidityBreakdown {
  const safeCurrent = Math.max(0, Math.round(emergencyCurrent));
  const safeNeeds = Math.max(0, Math.round(monthlyNeeds));
  const safeMonths = Math.max(1, Math.round(targetMonths));

  const layer1Target = safeNeeds;
  const layer2Target = safeNeeds * Math.max(0, safeMonths - 1);

  const layer1Funded = Math.min(safeCurrent, layer1Target);
  const layer2Funded = Math.min(layer2Target, Math.max(0, safeCurrent - layer1Funded));

  const layer1Pct =
    layer1Target > 0 ? Math.min(100, Math.round((layer1Funded / layer1Target) * 100)) : 0;
  const layer2Pct =
    layer2Target > 0 ? Math.min(100, Math.round((layer2Funded / layer2Target) * 100)) : 0;

  const suggestedBooks = safeMonths <= 2 ? 2 : Math.min(4, safeMonths - 1);
  const bookAmount = suggestedBooks > 0 ? Math.round(layer2Target / suggestedBooks) : 0;

  return {
    layer1Target,
    layer1Funded,
    layer1Pct,
    layer2Target,
    layer2Funded,
    layer2Pct,
    suggestedBooks,
    bookAmount,
  };
}

export interface SinkingFundMetrics {
  monthsLeft: number;
  remaining: number;
  monthlyNeeded: number;
  progressPct: number;
}

export function calculateSinkingFundMonthly(fund: SinkingFund, now: Date): SinkingFundMetrics {
  const parts = fund.targetDate.split('-');
  const targetYear = Number.parseInt(parts[0] ?? '', 10);
  const targetMonth = Number.parseInt(parts[1] ?? '', 10);

  let monthsLeft = 1;
  if (Number.isFinite(targetYear) && Number.isFinite(targetMonth)) {
    const rawDiff = (targetYear - now.getFullYear()) * 12 + (targetMonth - (now.getMonth() + 1));
    monthsLeft = Math.max(1, rawDiff);
  }

  const remaining = Math.max(0, Math.round(fund.targetAmount - fund.savedAmount));
  const monthlyNeeded = remaining === 0 ? 0 : Math.ceil(remaining / monthsLeft);
  const progressPct =
    fund.targetAmount > 0
      ? Math.min(100, Math.round((Math.max(0, fund.savedAmount) / fund.targetAmount) * 100))
      : 0;

  return {
    monthsLeft,
    remaining,
    monthlyNeeded,
    progressPct,
  };
}

export interface WeeklySummary {
  weekLabel: string;
  spentNeeds: number;
  spentWants: number;
  loggedSavings: number;
  totalSpent: number;
  weeklyBudgetPace: number;
  deltaVsPace: number; // positive = under pace (good)
  recentWants: Transaction[];
  usingExtendedWindow: boolean;
}

export function calculateWeeklySummary(
  transactions: Transaction[],
  monthlySpendable: number,
  now: Date
): WeeklySummary {
  const endMs = now.getTime();
  const start7 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
  const start14 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13, 0, 0, 0, 0);

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const weeklyBudgetPace = Math.round((Math.max(0, monthlySpendable) / daysInMonth) * 7);

  let spentNeeds = 0;
  let spentWants = 0;
  let loggedSavings = 0;
  const wants7: Transaction[] = [];
  const wants14: Transaction[] = [];

  for (const tx of transactions) {
    const t = new Date(tx.createdAt).getTime();
    if (!Number.isFinite(t) || t > endMs) continue;
    if (t >= start7.getTime()) {
      if (tx.category === 'needs') spentNeeds += tx.amount;
      else if (tx.category === 'wants') {
        spentWants += tx.amount;
        wants7.push(tx);
      } else if (tx.category === 'savings') {
        loggedSavings += tx.amount;
      }
    }
    if (t >= start14.getTime() && tx.category === 'wants') {
      wants14.push(tx);
    }
  }

  wants7.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  wants14.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalSpent = spentNeeds + spentWants;
  const pad = (n: number) => n.toString().padStart(2, '0');
  const weekLabel = `${pad(start7.getDate())}/${pad(start7.getMonth() + 1)}–${pad(now.getDate())}/${pad(now.getMonth() + 1)}`;

  return {
    weekLabel,
    spentNeeds,
    spentWants,
    loggedSavings,
    totalSpent,
    weeklyBudgetPace,
    deltaVsPace: weeklyBudgetPace - totalSpent,
    recentWants: wants7.length > 0 ? wants7 : wants14,
    usingExtendedWindow: wants7.length === 0 && wants14.length > 0,
  };
}

export function buildMonthlySummaryText(
  profile: UserProfile,
  budget: BudgetConfig,
  snapshot: FinancialSnapshot,
  coolingBox: CoolingItem[],
  sinkingFunds: SinkingFund[],
  now: Date
): string {
  const monthNum = (now.getMonth() + 1).toString().padStart(2, '0');
  const yearNum = now.getFullYear();
  const keptTotal = coolingBox
    .filter((i) => i.status === 'skipped')
    .reduce((sum, i) => sum + i.price, 0);
  const sinkingMonthlyTotal = sinkingFunds.reduce(
    (sum, f) => sum + calculateSinkingFundMonthly(f, now).monthlyNeeded,
    0
  );
  const savedRateActual =
    profile.monthlyIncome > 0
      ? Math.round((snapshot.loggedSavings / profile.monthlyIncome) * 100)
      : 0;

  return [
    `VUNG — TOM TAT TAI CHINH THANG ${monthNum}/${yearNum}`,
    `----------------------------------------`,
    `Tai san rong hien tai: ${formatVND(snapshot.netWorth)}`,
    `Thu nhap thang: ${formatVND(profile.monthlyIncome)} (phan bo ${budget.needsPct}/${budget.wantsPct}/${budget.savingsPct})`,
    `Quy khan cap: ${formatVND(snapshot.emergencyCurrent)} / ${formatVND(snapshot.emergencyTargetMax)} (${snapshot.emergencyMonthsCovered.toFixed(1).replace('.', ',')} thang)`,
    `Da chi thang nay: ${formatVND(snapshot.spentThisMonth)} (Thiet yeu ${formatVND(snapshot.spentNeeds)} | Huong thu ${formatVND(snapshot.spentWants)})`,
    `Tich luy da ghi nhan thang nay: ${formatVND(snapshot.loggedSavings)} (${savedRateActual}% thu nhap)`,
    `An toan de tieu hom nay: ${formatVND(snapshot.safeToday)}`,
    `Tien giu lai qua Hop cho 48h: ${formatVND(keptTotal)}`,
    `Can trich Quy khong deu/thang: ${formatVND(sinkingMonthlyTotal)}`,
  ].join('\n');
}

export interface SimulationPoint {
  year: number;
  dcaValue: number;
  fixedValue: number;
  dcaPrincipal: number;
  fixedPrincipal: number;
  monthlyContribAtYear: number;
}

export interface SimulationResult {
  points: SimulationPoint[];
  finalDcaValue: number;
  finalFixedValue: number;
  finalDelta: number;
  finalDcaPrincipal: number;
  effectiveAnnualRate: number;
  effectiveFixedRate: number;
  milestones: Array<{ year: number; dcaValue: number; fixedValue: number; delta: number }>;
}

export function simulateGrowth(params: SimulatorConfig, monthlyIncome: number): SimulationResult {
  const nominalRate = SCENARIO_RATES[params.scenario].rate;
  const effectiveAnnualRate = params.adjustInflation
    ? (1 + nominalRate) / (1 + DEFAULT_INFLATION_RATE) - 1
    : nominalRate;
  const effectiveFixedRate = params.adjustInflation
    ? (1 + FIXED_SAVINGS_RATE) / (1 + DEFAULT_INFLATION_RATE) - 1
    : FIXED_SAVINGS_RATE;

  const monthlyDcaRate = Math.pow(1 + effectiveAnnualRate, 1 / 12) - 1;
  const monthlyFixedRate = Math.pow(1 + effectiveFixedRate, 1 / 12) - 1;

  const totalYears = Math.max(1, Math.min(15, Math.round(params.years)));
  const maxYearToCompute = Math.max(totalYears, 10);
  const annualEscalationAmount = Math.max(0, (monthlyIncome * params.escalationPct) / 100);
  const bonus13thExtra = params.includeBonus13th ? Math.round(Math.max(0, monthlyIncome) * 0.5) : 0;

  let dcaBalance = Math.max(0, params.initialInvest);
  let fixedBalance = Math.max(0, params.initialInvest);
  let dcaPrincipal = Math.max(0, params.initialInvest);
  let fixedPrincipal = Math.max(0, params.initialInvest);

  const allPoints: SimulationPoint[] = [
    {
      year: 0,
      dcaValue: Math.round(dcaBalance),
      fixedValue: Math.round(fixedBalance),
      dcaPrincipal: Math.round(dcaPrincipal),
      fixedPrincipal: Math.round(fixedPrincipal),
      monthlyContribAtYear: Math.round(params.monthlyContribution),
    },
  ];

  for (let year = 1; year <= maxYearToCompute; year++) {
    const monthlyContrib = Math.max(0, params.monthlyContribution) + (year - 1) * annualEscalationAmount;
    for (let m = 1; m <= 12; m++) {
      const bonus = m === 12 ? bonus13thExtra : 0;
      dcaBalance = dcaBalance * (1 + monthlyDcaRate) + monthlyContrib + bonus;
      dcaPrincipal += monthlyContrib + bonus;

      fixedBalance = fixedBalance * (1 + monthlyFixedRate) + Math.max(0, params.monthlyContribution);
      fixedPrincipal += Math.max(0, params.monthlyContribution);
    }

    allPoints.push({
      year,
      dcaValue: Math.round(dcaBalance),
      fixedValue: Math.round(fixedBalance),
      dcaPrincipal: Math.round(dcaPrincipal),
      fixedPrincipal: Math.round(fixedPrincipal),
      monthlyContribAtYear: Math.round(monthlyContrib),
    });
  }

  const points = allPoints.slice(0, totalYears + 1);
  const finalPoint = points[points.length - 1];

  const milestones = [3, 5, 10].map((yr) => {
    const pt = allPoints[yr];
    return {
      year: yr,
      dcaValue: pt.dcaValue,
      fixedValue: pt.fixedValue,
      delta: pt.dcaValue - pt.fixedValue,
    };
  });

  return {
    points,
    finalDcaValue: finalPoint.dcaValue,
    finalFixedValue: finalPoint.fixedValue,
    finalDelta: finalPoint.dcaValue - finalPoint.fixedValue,
    finalDcaPrincipal: finalPoint.dcaPrincipal,
    effectiveAnnualRate,
    effectiveFixedRate,
    milestones,
  };
}
