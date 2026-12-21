export type ScienceId =
  | 'save_more_tomorrow'
  | 'mental_accounting'
  | 'rule_50_30_20'
  | 'pain_of_paying'
  | 'implementation_intentions'
  | 'future_self_continuity'
  | 'low_cost_discipline'
  | 'sustainable_happiness'
  | 'habit_friction';

export type ExpenseCategory = 'needs' | 'wants' | 'savings';

export type BudgetMode = '50_30_20' | '50_20_30' | 'custom';

export type ReturnScenario = 'conservative' | 'balanced' | 'growth';

export type PlaybookCategory =
  | 'spending'
  | 'saving'
  | 'investing'
  | 'income_mindset';

export type AppTab = 'overview' | 'allocation' | 'growth' | 'playbook';

export type ImpulseTrigger =
  | 'discount_fomo'
  | 'peer_pressure'
  | 'fatigue_emotion'
  | 'genuine_upgrade';

export interface ScienceStudy {
  id: ScienceId;
  shortLabel: string;
  title: string;
  authors: string;
  year: string;
  journal: string;
  mechanism: string;
  keyFinding: string;
  vietnamApplication: string;
}

export interface MicroActionTemplate {
  id: string;
  scienceId: ScienceId;
  title: (monthlyIncome: number, payday: number) => string;
  detail: (monthlyIncome: number, payday: number) => string;
}

export interface Transaction {
  id: string;
  amount: number;
  category: ExpenseCategory;
  note: string;
  createdAt: string; // ISO string
}

export interface IfThenRule {
  id: string;
  trigger: string;
  action: string;
  enabled: boolean;
  checkedThisMonth: boolean;
  isPaydayStep: boolean;
  scienceId?: ScienceId;
  isCustom?: boolean;
  playbookCardId?: string;
}

export interface CoolingItem {
  id: string;
  name: string;
  price: number;
  note?: string;
  createdAt: string; // ISO string
  status: 'waiting' | 'skipped' | 'bought';
  resolvedAt?: string;
  trigger?: ImpulseTrigger;
  transferredToSavings?: boolean;
}

export interface SinkingFund {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // 'YYYY-MM'
  note?: string;
}

export interface WeeklyReviewEntry {
  id: string;
  createdAt: string; // ISO string
  weekLabel: string;
  worthTxId?: string;
  worthLabel?: string;
  skipTxId?: string;
  skipLabel?: string;
  adjustment: string;
}

export interface UserProfile {
  initialCapital: number;
  monthlyIncome: number;
  payday: number; // 1-28
  workHoursPerMonth: number;
  emergencyTargetMonths: 3 | 4 | 6;
}

export interface CapitalSplit {
  emergency: number;
  invest: number;
  skill: number;
}

export interface BudgetConfig {
  mode: BudgetMode;
  needsPct: number;
  wantsPct: number;
  savingsPct: number;
}

export interface SimulatorConfig {
  initialInvest: number;
  monthlyContribution: number;
  years: number; // 1-15
  escalationPct: number; // 0-5
  scenario: ReturnScenario;
  adjustInflation: boolean;
  includeBonus13th?: boolean;
}

export interface MicroActionState {
  index: number;
  completedDates: Record<string, boolean>; // 'YYYY-MM-DD' -> true
}

export interface AppState {
  version: 2;
  profile: UserProfile;
  capitalSplit: CapitalSplit;
  budget: BudgetConfig;
  transactions: Transaction[];
  rules: IfThenRule[];
  coolingBox: CoolingItem[];
  microAction: MicroActionState;
  simulator: SimulatorConfig;
  sinkingFunds: SinkingFund[];
  weeklyReviews: WeeklyReviewEntry[];
  paydayLogs: Record<string, boolean>; // 'YYYY-MM' -> true
}
