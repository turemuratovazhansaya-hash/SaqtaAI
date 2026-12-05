import type { BusinessProfile, ForecastDay, RiskResult, Transaction } from './types';
import { analyzeRisk, buildForecast } from './cashflow';
import { applyScenario, SCENARIO_DEFS } from './scenarios';
import { formatCurrency, formatDateFull, today } from './format';

export interface AIInsight {
  id: string;
  title: string;
  text: string;
  severity: 'danger' | 'warning' | 'info' | 'success';
}

export interface AIContext {
  business: BusinessProfile;
  transactions: Transaction[];
  forecast: ForecastDay[];
  risk: RiskResult;
}

export function buildAIContext(business: BusinessProfile, transactions: Transaction[]): AIContext {
  const forecast = buildForecast(transactions, business);
  const risk = analyzeRisk(forecast, business);
  return { business, transactions, forecast, risk };
}

export function generateAIInsights(ctx: AIContext): AIInsight[] {
  const { business, transactions, risk, forecast } = ctx;
  const insights: AIInsight[] = [];
  let n = 0;

  if (risk.level === 'high' && risk.firstRiskDate) {
    const daysUntilRisk = Math.ceil(
      (new Date(risk.firstRiskDate).getTime() - new Date(today()).getTime()) / (1000 * 60 * 60 * 24)
    );
    insights.push({
      id: `ai-${n++}`,
      title: 'Риск кассового разрыва',
      text: `ИИ обнаружил, что через ${daysUntilRisk} ${pluralDays(daysUntilRisk)} остаток денег может уйти в минус. Максимальный дефицит составит ${formatCurrency(risk.maxDeficit)}. Рекомендуем связаться с клиентами для ускорения оплат или обсудить отсрочку с поставщиками.`,
      severity: 'danger',
    });
  } else if (risk.level === 'medium') {
    insights.push({
      id: `ai-${n++}`,
      title: 'Средний риск',
      text: `ИИ отмечает, что минимальный остаток (${formatCurrency(risk.minBalance)}) приближается к резерву (${formatCurrency(business.emergencyReserve)}). Стоит проверить календарь выплат и убедиться, что резерв достаточен.`,
      severity: 'warning',
    });
  } else {
    insights.push({
      id: `ai-${n++}`,
      title: 'Финансовое состояние стабильно',
      text: `ИИ анализирует прогноз на 30 дней: остаток денег остаётся выше безопасного уровня. Риск кассового разрыва не обнаружен. Продолжайте отслеживать поступления и расходы.`,
      severity: 'success',
    });
  }

  const lowProbIncome = transactions.filter((t) => t.type === 'income' && t.probability === 'Низкая');
  if (lowProbIncome.length > 0) {
    const total = lowProbIncome.reduce((s, t) => s + t.amount, 0);
    insights.push({
      id: `ai-${n++}`,
      title: 'Поступления с низкой вероятностью',
      text: `ИИ выявил ${lowProbIncome.length} ${pluralOps(lowProbIncome.length)} с низкой вероятностью на сумму ${formatCurrency(total)}. Не стоит полагаться на эти деньги при планировании выплат. Свяжитесь с клиентами для подтверждения.`,
      severity: 'warning',
    });
  }

  const sortedTxns = transactions.slice().sort((a, b) => a.date.localeCompare(b.date));
  const largeExpenses = sortedTxns.filter((t) => t.type === 'expense' && t.amount >= 100000);
  if (largeExpenses.length >= 2) {
    const firstDate = largeExpenses[0].date;
    const secondDate = largeExpenses[1].date;
    const diff = Math.abs(new Date(secondDate).getTime() - new Date(firstDate).getTime()) / (1000 * 60 * 60 * 24);
    if (diff <= 7) {
      insights.push({
        id: `ai-${n++}`,
        title: 'Крупные выплаты близко друг к другу',
        text: `ИИ обнаружил, что две крупные выплаты (${formatCurrency(largeExpenses[0].amount)} и ${formatCurrency(largeExpenses[1].amount)}) запланированы в течение ${Math.ceil(diff)} ${pluralDays(Math.ceil(diff))}. Это может создать давление на денежный поток. Рассмотрите перенос одной из выплат.`,
        severity: 'warning',
      });
    }
  }

  const incomeTotal = risk.totalIncome;
  const expenseTotal = risk.totalExpense;
  if (incomeTotal > 0 && expenseTotal > 0) {
    const ratio = expenseTotal / incomeTotal;
    if (ratio > 0.85) {
      insights.push({
        id: `ai-${n++}`,
        title: 'Высокая доля расходов',
        text: `ИИ подсчитал: плановые выплаты составляют ${Math.round(ratio * 100)}% от ожидаемых поступлений. Это оставляет мало пространства для манёвра. Стоит поискать способы сократить необязательные расходы.`,
        severity: 'warning',
      });
    }
  }

  const week1 = forecast.slice(0, 7);
  const week1Expense = week1.reduce((s, d) => s + d.expense, 0);
  const week1Income = week1.reduce((s, d) => s + d.income, 0);
  if (week1Expense > week1Income && week1Expense > 0) {
    insights.push({
      id: `ai-${n++}`,
      title: 'Первая неделя — отрицательный поток',
      text: `ИИ прогнозирует, что в ближайшие 7 дней выплаты (${formatCurrency(week1Expense)}) превысят поступления (${formatCurrency(week1Income)}). Дефицит составит ${formatCurrency(week1Expense - week1Income)}. Проверьте, можно ли перенести часть выплат.`,
      severity: 'info',
    });
  }

  if (business.hasLoan) {
    const loanTxns = transactions.filter((t) => t.type === 'expense' && t.category === 'Кредит');
    if (loanTxns.length > 0) {
      insights.push({
        id: `ai-${n++}`,
        title: 'Кредитные платежи в графике',
        text: `ИИ видит ${loanTxns.length} ${pluralOps(loanTxns.length)} по кредиту в прогнозируемом периоде. Убедитесь, что денег хватит на каждый платёж, чтобы избежать штрафов.`,
        severity: 'info',
      });
    }
  }

  const worstScenario = SCENARIO_DEFS
    .map((s) => applyScenario(s.id, transactions, business))
    .filter((r) => r.riskLevel === 'high')
    .sort((a, b) => b.maxDeficit - a.maxDeficit)[0];
  if (worstScenario && risk.level !== 'high') {
    const scenarioDef = SCENARIO_DEFS.find((s) => s.id === worstScenario.id);
    insights.push({
      id: `ai-${n++}`,
      title: 'Сценарий с наибольшим риском',
      text: `ИИ смоделировал все сценарии. Худший вариант: «${scenarioDef?.title}» — это приведёт к дефициту ${formatCurrency(worstScenario.maxDeficit)}. Рекомендуем проверить устойчивость к этому сценарию.`,
      severity: 'warning',
    });
  }

  return insights;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export function aiChatAnswer(question: string, ctx: AIContext): string {
  const q = question.toLowerCase().trim();
  const { business, transactions, risk, forecast } = ctx;

  if (q.includes('риск') || q.includes('кассов') || q.includes('разрыв') || q.includes('дефицит')) {
    if (risk.level === 'high' && risk.firstRiskDate) {
      return `Согласно анализу, риск кассового разрыва высокий. Первая дата, когда остаток уйдёт в минус — ${formatDateFull(risk.firstRiskDate)}. Максимальный дефицит составит ${formatCurrency(risk.maxDeficit)}.\n\nИИ рекомендует:\n• Связаться с клиентами для ускорения оплат\n• Обсудить отсрочку с поставщиками\n• Проверить возможность переноса части выплат`;
    }
    if (risk.level === 'medium') {
      return `Риск средний. Минимальный остаток (${formatCurrency(risk.minBalance)}) близок к резерву (${formatCurrency(business.emergencyReserve)}). Кассового разрыва нет, но стоит быть осторожнее.\n\nИИ рекомендует проверить календарь выплат и убедиться, что резерв достаточен.`;
    }
    return `Риск кассового разрыва низкий. Прогнозный остаток остаётся выше безопасного уровня все 30 дней. Минимальный остаток — ${formatCurrency(risk.minBalance)}.`;
  }

  if (q.includes('баланс') || q.includes('остаток') || q.includes('деньги') || q.includes('сколько')) {
    return `Текущий остаток: ${formatCurrency(business.currentBalance)}.\nМинимальный прогнозный остаток: ${formatCurrency(risk.minBalance)}.\nОстаток через 30 дней: ${formatCurrency(risk.endingBalance)}.\n\nИИ прогнозирует ${risk.endingBalance > business.currentBalance ? 'рост' : 'снижение'} остатка на ${formatCurrency(Math.abs(risk.endingBalance - business.currentBalance))}.`;
  }

  if (q.includes('поступлен') || q.includes('доход') || q.includes('выручка') || q.includes('прибыль')) {
    const incomeTxns = transactions.filter((t) => t.type === 'income');
    const confirmed = incomeTxns.filter((t) => t.status === 'Подтверждено');
    const pending = incomeTxns.filter((t) => t.status === 'Ожидается');
    return `Ожидаемые поступления за 30 дней: ${formatCurrency(risk.totalIncome)}.\n• Подтверждено: ${formatCurrency(confirmed.reduce((s, t) => s + t.amount, 0))} (${confirmed.length} ${pluralOps(confirmed.length)})\n• Ожидается: ${formatCurrency(pending.reduce((s, t) => s + t.amount, 0))} (${pending.length} ${pluralOps(pending.length)})\n\nИИ отмечает: ${pending.length > confirmed.length ? 'большая часть поступлений ещё не подтверждена — стоит ускорить подтверждение.' : 'большая часть поступлений подтверждена — ситуация стабильная.'}`;
  }

  if (q.includes('расход') || q.includes('выплат') || q.includes('затрат') || q.includes('трат')) {
    const expenseTxns = transactions.filter((t) => t.type === 'expense');
    const byCategory = new Map<string, number>();
    expenseTxns.forEach((t) => byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount));
    const sorted = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 3);
    return `Плановые выплаты за 30 дней: ${formatCurrency(risk.totalExpense)}.\n\nТоп-3 категории расходов:\n${top.map(([cat, amt], i) => `${i + 1}. ${cat}: ${formatCurrency(amt)}`).join('\n')}\n\nИИ рекомендует обратить внимание на крупнейшую категорию «${sorted[0][0]}» — ${Math.round((sorted[0][1] / risk.totalExpense) * 100)}% всех выплат.`;
  }

  if (q.includes('сценарий') || q.includes('что если') || q.includes('вариант')) {
    const results = SCENARIO_DEFS.map((s) => {
      const r = applyScenario(s.id, transactions, business);
      return { title: s.title, level: r.riskLevel, deficit: r.maxDeficit };
    });
    const worst = results.filter((r) => r.level === 'high').sort((a, b) => b.deficit - a.deficit);
    if (worst.length > 0) {
      return `ИИ смоделировал 5 сценариев:\n\n${results.map((r) => `• ${r.title}: ${r.level === 'high' ? 'высокий риск' : r.level === 'medium' ? 'средний риск' : 'низкий риск'}${r.deficit > 0 ? ` (дефицит ${formatCurrency(r.deficit)})` : ''}`).join('\n')}\n\nСамый опасный сценарий: «${worst[0].title}». Рекомендуем проверить устойчивость к нему.`;
    }
    return `ИИ смоделировал 5 сценариев:\n\n${results.map((r) => `• ${r.title}: ${r.level === 'high' ? 'высокий риск' : r.level === 'medium' ? 'средний риск' : 'низкий риск'}`).join('\n')}\n\nВо всех сценариях риск кассового разрыва не обнаружен — бизнес устойчив.`;
  }

  if (q.includes('резерв') || q.includes('подушк') || q.includes('сбережен')) {
    const reserve = business.emergencyReserve;
    const minBalance = risk.minBalance;
    if (minBalance < reserve) {
      return `Ваш финансовый резерв: ${formatCurrency(reserve)}.\nМинимальный прогнозный остаток: ${formatCurrency(minBalance)}.\n\nИИ предупреждает: остаток опустится ниже резерва. Стоит пополнить резерв или сократить расходы.`;
    }
    return `Ваш финансовый резерв: ${formatCurrency(reserve)}.\nМинимальный прогнозный остаток: ${formatCurrency(minBalance)}.\n\nИИ подтверждает: резерв достаточен, остаток не опустится ниже резерва в течение 30 дней.`;
  }

  if (q.includes('рекоменд') || q.includes('совет') || q.includes('что делать') || q.includes('как')) {
    const insights = generateAIInsights(ctx);
    return `ИИ подготовил рекомендации на основе анализа:\n\n${insights.map((i, idx) => `${idx + 1}. ${i.title} — ${i.text}`).join('\n\n')}`;
  }

  if (q.includes('недел') || q.includes('ближайш') || q.includes('скоро')) {
    const week = forecast.slice(0, 7);
    const weekIncome = week.reduce((s, d) => s + d.income, 0);
    const weekExpense = week.reduce((s, d) => s + d.expense, 0);
    const weekTxns = week.filter((d) => d.transactions.length > 0);
    return `Ближайшие 7 дней:\n• Поступления: ${formatCurrency(weekIncome)}\n• Выплаты: ${formatCurrency(weekExpense)}\n• Чистый поток: ${formatCurrency(weekIncome - weekExpense)}\n\n${weekTxns.length} ${pluralDays(weekTxns.length)} с операциями. ${weekExpense > weekIncome ? 'ИИ отмечает, что выплаты превысят поступления — следите за остатком.' : 'ИИ отмечает, что поступления превышают выплаты — ситуация благоприятная.'}`;
  }

  if (q.includes('клиент') || q.includes('оплата') || q.includes('дебитор')) {
    const clientTxns = transactions.filter((t) => t.type === 'income' && (t.category === 'Оплата клиента' || t.category === 'Предоплата'));
    if (clientTxns.length === 0) return 'В прогнозе нет операций по оплате клиентов. Добавьте ожидаемые поступления, чтобы ИИ мог проанализировать.';
    const pending = clientTxns.filter((t) => t.status === 'Ожидается');
    return `Операций по клиентам: ${clientTxns.length} (${pluralOps(clientTxns.length)}).\n• Ожидают оплаты: ${pending.length}\n• Сумма ожиданий: ${formatCurrency(pending.reduce((s, t) => s + t.amount, 0))}\n\nИИ рекомендует: ${pending.length > 0 ? 'свяжитесь с клиентами для подтверждения дат оплат.' : 'все оплаты подтверждены.'}`;
  }

  if (q.includes('поставщик') || q.includes('закупк')) {
    const supplierTxns = transactions.filter((t) => t.type === 'expense' && (t.category === 'Поставщик' || t.category === 'Закупка'));
    if (supplierTxns.length === 0) return 'В прогнозе нет операций по поставщикам.';
    const total = supplierTxns.reduce((s, t) => s + t.amount, 0);
    return `Выплаты поставщикам: ${supplierTxns.length} ${pluralOps(supplierTxns.length)} на сумму ${formatCurrency(total)}.\n\nИИ рекомендует: ${risk.level === 'high' ? 'обсудите отсрочку или разделение платежей с поставщиками.' : 'график выплат поставщикам выглядит управляемым.'}`;
  }

  if (q.includes('привет') || q.includes('здравств') || q.includes('hi') || q.includes('hello')) {
    return `Здравствуйте! Я ИИ-ассистент SaqtaAI. Я проанализировал ваш финансовый прогноз на 30 дней.\n\nТекущий статус: ${risk.level === 'high' ? 'высокий риск кассового разрыва' : risk.level === 'medium' ? 'средний риск' : 'стабильное состояние'}.\n\nЯ могу ответить на вопросы о рисках, остатке денег, поступлениях, расходах, сценариях и рекомендациях. Спросите меня!`;
  }

  return `Я ИИ-ассистент SaqtaAI. Я анализирую ваш финансовый прогноз на основе данных бизнеса «${business.name}».\n\nЯ могу рассказать о:\n• Риске кассового разрыва и его причинах\n• Остатке денег и прогнозе на 30 дней\n• Поступлениях и выплатах\n• Сценариях «что если»\n• Рекомендациях ИИ\n• Ближайшей неделе\n\nЗадайте вопрос, например: «Какой у меня риск?», «Сколько денег останется?», «Что если выручка упадёт?»`;
}

function pluralDays(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'дня';
  return 'дней';
}

function pluralOps(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'операция';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'операции';
  return 'операций';
}
