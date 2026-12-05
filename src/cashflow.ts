import type { BusinessProfile, ForecastDay, RiskResult, Transaction } from './types';
import { addDays, formatDate, parseISODate, today } from './format';

export function buildForecast(
  transactions: Transaction[],
  profile: BusinessProfile,
  days = 30
): ForecastDay[] {
  const start = today();
  const result: ForecastDay[] = [];
  let prevClosing = profile.currentBalance;

  for (let i = 0; i < days; i++) {
    const dateISO = addDays(start, i);
    const dayDate = parseISODate(dateISO);
    const dayTxns = transactions.filter((t) => t.date === dateISO);

    let income = 0;
    let expense = 0;
    for (const t of dayTxns) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }

    const closing = prevClosing + income - expense;
    result.push({
      date: dateISO,
      dateLabel: formatDate(dateISO),
      income,
      expense,
      closingBalance: closing,
      transactions: dayTxns,
    });
    prevClosing = closing;
  }

  return result;
}

export function analyzeRisk(forecast: ForecastDay[], profile: BusinessProfile): RiskResult {
  let minBalance = Infinity;
  let maxDeficit = 0;
  let firstRiskDate: string | null = null;
  let totalIncome = 0;
  let totalExpense = 0;
  const reasons: string[] = [];

  for (const day of forecast) {
    totalIncome += day.income;
    totalExpense += day.expense;
    if (day.closingBalance < minBalance) {
      minBalance = day.closingBalance;
    }
    if (day.closingBalance < 0) {
      if (firstRiskDate === null) firstRiskDate = day.date;
      const deficit = Math.abs(day.closingBalance);
      if (deficit > maxDeficit) maxDeficit = deficit;
    }
  }

  if (minBalance === Infinity) minBalance = profile.currentBalance;
  const endingBalance = forecast.length > 0 ? forecast[forecast.length - 1].closingBalance : profile.currentBalance;

  // Calculate total expenses in next 3 days for medium risk check
  const next3DaysExpense = forecast.slice(0, 3).reduce((sum, d) => sum + d.expense, 0);

  let level: RiskResult['level'];
  if (firstRiskDate !== null) {
    level = 'high';
  } else if (minBalance < profile.emergencyReserve || minBalance < next3DaysExpense) {
    level = 'medium';
  } else {
    level = 'low';
  }

  // Build reasons
  if (level === 'high' && firstRiskDate) {
    const riskIdx = forecast.findIndex((d) => d.date === firstRiskDate);
    // Large expenses before risk date
    const beforeRisk = forecast.slice(0, riskIdx + 1);
    const largeExpenses: { description: string; amount: number; date: string }[] = [];
    for (const day of beforeRisk) {
      for (const t of day.transactions) {
        if (t.type === 'expense' && t.amount >= 100000) {
          largeExpenses.push({ description: t.description, amount: t.amount, date: day.date });
        }
      }
    }
    for (const e of largeExpenses) {
      reasons.push(`Крупная выплата «${e.description}» на ${formatDate(e.date)} — ${e.amount.toLocaleString('ru-RU')} ₸`);
    }

    // Income after risk date
    const afterRisk = forecast.slice(riskIdx);
    const incomeAfter: { description: string; amount: number; date: string }[] = [];
    for (const day of afterRisk) {
      for (const t of day.transactions) {
        if (t.type === 'income') {
          incomeAfter.push({ description: t.description, amount: t.amount, date: day.date });
        }
      }
    }
    for (const inc of incomeAfter) {
      reasons.push(`Поступление «${inc.description}» ожидается позже — ${formatDate(inc.date)}, ${inc.amount.toLocaleString('ru-RU')} ₸`);
    }

    if (largeExpenses.length > 0 || incomeAfter.length > 0) {
      reasons.push('Обязательные выплаты наступают раньше ожидаемого поступления денег.');
    }
  } else if (level === 'medium') {
    if (minBalance < profile.emergencyReserve) {
      reasons.push(`Минимальный прогнозный остаток (${Math.round(minBalance).toLocaleString('ru-RU')} ₸) ниже резерва (${profile.emergencyReserve.toLocaleString('ru-RU')} ₸).`);
    }
    if (minBalance < next3DaysExpense && next3DaysExpense > 0) {
      reasons.push(`Минимальный остаток меньше выплат за ближайшие 3 дня (${next3DaysExpense.toLocaleString('ru-RU')} ₸).`);
    }
    reasons.push('Стоит проверить календарь выплат и убедиться, что резерв достаточен.');
  } else {
    reasons.push('Прогнозный остаток остаётся выше безопасного уровня в течение 30 дней.');
  }

  return {
    level,
    firstRiskDate,
    maxDeficit,
    minBalance,
    endingBalance,
    totalIncome,
    totalExpense,
    reasons,
  };
}
