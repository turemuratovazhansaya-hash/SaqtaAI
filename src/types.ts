export type Lang = 'ru' | 'kz';

export type TransactionType = 'income' | 'expense';

export type IncomeCategory = 'Продажи' | 'Оплата клиента' | 'Предоплата' | 'Другое поступление';
export type ExpenseCategory =
  | 'Аренда'
  | 'Зарплата'
  | 'Поставщик'
  | 'Закупка'
  | 'Налоги'
  | 'Кредит'
  | 'Коммунальные услуги'
  | 'Другое';

export type TransactionCategory = IncomeCategory | ExpenseCategory;

export type Probability = 'Высокая' | 'Средняя' | 'Низкая';
export type Status = 'Ожидается' | 'Подтверждено';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  amount: number; // always positive; type determines sign
  date: string; // ISO yyyy-mm-dd
  status: Status;
  probability?: Probability; // for income
}

export interface BusinessProfile {
  name: string;
  category: string;
  city: string;
  employees: number;
  currentBalance: number;
  averageMonthlyRevenue: number;
  fixedMonthlyCosts: number;
  emergencyReserve: number;
  hasLoan: boolean;
  hasReceivables: boolean;
}

export type RiskLevel = 'low' | 'medium' | 'high';

export interface ForecastDay {
  date: string; // ISO
  dateLabel: string; // dd.MM
  income: number;
  expense: number;
  closingBalance: number;
  transactions: Transaction[];
}

export interface RiskResult {
  level: RiskLevel;
  firstRiskDate: string | null;
  maxDeficit: number;
  minBalance: number;
  endingBalance: number;
  totalIncome: number;
  totalExpense: number;
  reasons: string[];
}

export type ScenarioId =
  | 'revenue_down_20'
  | 'client_delay_7'
  | 'supplier_up_15'
  | 'supplier_delay_7'
  | 'client_prepay';

export interface ScenarioResult {
  id: ScenarioId;
  transactions: Transaction[];
  risk: RiskResult;
  firstRiskDate: string | null;
  maxDeficit: number;
  riskLevel: RiskLevel;
}

export interface InvitationCode {
  code: string;
  role: string;
  expiry: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  isOwner: boolean;
}

export interface ActivityRecord {
  id: string;
  user: string;
  role: string;
  action: string;
  timestamp: string; // ISO datetime
}

export type PageId =
  | 'landing'
  | 'register'
  | 'login'
  | 'workspace'
  | 'dashboard'
  | 'passport'
  | 'calendar'
  | 'forecast'
  | 'scenarios'
  | 'recommendations'
  | 'report'
  | 'team'
  | 'activity'
  | 'ai-chat';

export const INCOME_CATEGORIES: IncomeCategory[] = ['Продажи', 'Оплата клиента', 'Предоплата', 'Другое поступление'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Аренда',
  'Зарплата',
  'Поставщик',
  'Закупка',
  'Налоги',
  'Кредит',
  'Коммунальные услуги',
  'Другое',
];
export const ALL_CATEGORIES: TransactionCategory[] = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export const BUSINESS_CATEGORIES = [
  'Общественное питание',
  'Розничная торговля',
  'Услуги',
  'Строительство',
  'Производство',
  'Другое',
];
