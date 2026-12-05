import type { BusinessProfile, ScenarioId, ScenarioResult, Transaction } from './types';
import { addDays } from './format';
import { analyzeRisk, buildForecast } from './cashflow';

export interface ScenarioDef {
  id: ScenarioId;
  title: string;
  description: string;
  icon: string;
}

export const SCENARIO_DEFS: ScenarioDef[] = [
  {
    id: 'revenue_down_20',
    title: 'Выручка снизится на 20%',
    description: 'Снизить все будущие поступления от продаж на 20%',
    icon: 'trending-down',
  },
  {
    id: 'client_delay_7',
    title: 'Клиент задержит оплату на 7 дней',
    description: 'Перенести будущую оплату клиента на 7 дней вперёд',
    icon: 'clock',
  },
  {
    id: 'supplier_up_15',
    title: 'Расходы поставщикам вырастут на 15%',
    description: 'Увеличить будущие выплаты поставщикам и закупки на 15%',
    icon: 'package',
  },
  {
    id: 'supplier_delay_7',
    title: 'Поставщик предоставит отсрочку на 7 дней',
    description: 'Перенести самую крупную будущую выплату поставщику на 7 дней вперёд',
    icon: 'calendar-clock',
  },
  {
    id: 'client_prepay',
    title: 'Клиент внесёт предоплату',
    description: 'Добавить поступление 100 000 ₸ через 2 дня',
    icon: 'wallet',
  },
];

export function applyScenario(
  scenarioId: ScenarioId,
  transactions: Transaction[],
  profile: BusinessProfile
): ScenarioResult {
  let modified = transactions.map((t) => ({ ...t }));

  switch (scenarioId) {
    case 'revenue_down_20': {
      modified = modified.map((t) =>
        t.type === 'income' && t.category === 'Продажи'
          ? { ...t, amount: Math.round(t.amount * 0.8) }
          : t
      );
      break;
    }
    case 'client_delay_7': {
      modified = modified.map((t) =>
        t.type === 'income' && t.category === 'Оплата клиента'
          ? { ...t, date: addDays(t.date, 7) }
          : t
      );
      break;
    }
    case 'supplier_up_15': {
      modified = modified.map((t) =>
        t.type === 'expense' && (t.category === 'Поставщик' || t.category === 'Закупка')
          ? { ...t, amount: Math.round(t.amount * 1.15) }
          : t
      );
      break;
    }
    case 'supplier_delay_7': {
      const supplierTxns = modified
        .filter((t) => t.type === 'expense' && (t.category === 'Поставщик' || t.category === 'Закупка'))
        .sort((a, b) => b.amount - a.amount);
      if (supplierTxns.length > 0) {
        const largestId = supplierTxns[0].id;
        modified = modified.map((t) =>
          t.id === largestId ? { ...t, date: addDays(t.date, 7) } : t
        );
      }
      break;
    }
    case 'client_prepay': {
      modified = [
        ...modified,
        {
          id: `prepay-${Date.now()}`,
          type: 'income' as const,
          category: 'Предоплата' as const,
          description: 'Предоплата от клиента',
          amount: 100000,
          date: addDays(new Date().toISOString().slice(0, 10), 2),
          status: 'Ожидается' as const,
          probability: 'Высокая' as const,
        },
      ];
      break;
    }
  }

  const forecast = buildForecast(modified, profile);
  const risk = analyzeRisk(forecast, profile);

  return {
    id: scenarioId,
    transactions: modified,
    risk,
    firstRiskDate: risk.firstRiskDate,
    maxDeficit: risk.maxDeficit,
    riskLevel: risk.level,
  };
}
