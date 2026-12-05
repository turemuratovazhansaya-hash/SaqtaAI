import type { BusinessProfile, Transaction } from './types';
import { addDays, today } from './format';

export const DEMO_BUSINESS: BusinessProfile = {
  name: 'Кофейня Демо',
  category: 'Общественное питание',
  city: 'Актобе',
  employees: 3,
  currentBalance: 300000,
  averageMonthlyRevenue: 850000,
  fixedMonthlyCosts: 450000,
  emergencyReserve: 50000,
  hasLoan: false,
  hasReceivables: true,
};

export function createDemoTransactions(): Transaction[] {
  const base = today();
  return [
    {
      id: 'demo-1',
      type: 'expense',
      category: 'Аренда',
      description: 'Аренда помещения',
      amount: 250000,
      date: addDays(base, 3),
      status: 'Ожидается',
    },
    {
      id: 'demo-2',
      type: 'expense',
      category: 'Поставщик',
      description: 'Закупка кофе и продуктов',
      amount: 180000,
      date: addDays(base, 5),
      status: 'Ожидается',
    },
    {
      id: 'demo-3',
      type: 'income',
      category: 'Оплата клиента',
      description: 'Ожидаемая оплата от клиента',
      amount: 300000,
      date: addDays(base, 8),
      status: 'Ожидается',
      probability: 'Средняя',
    },
    {
      id: 'demo-4',
      type: 'expense',
      category: 'Зарплата',
      description: 'Заработная плата',
      amount: 220000,
      date: addDays(base, 13),
      status: 'Ожидается',
    },
    {
      id: 'demo-5',
      type: 'income',
      category: 'Продажи',
      description: 'Плановая выручка',
      amount: 250000,
      date: addDays(base, 18),
      status: 'Ожидается',
      probability: 'Высокая',
    },
    {
      id: 'demo-6',
      type: 'expense',
      category: 'Налоги',
      description: 'Налоговый платёж',
      amount: 70000,
      date: addDays(base, 22),
      status: 'Ожидается',
    },
    {
      id: 'demo-7',
      type: 'income',
      category: 'Продажи',
      description: 'Плановая выручка',
      amount: 280000,
      date: addDays(base, 28),
      status: 'Ожидается',
      probability: 'Высокая',
    },
  ];
}

export function generateId(): string {
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
