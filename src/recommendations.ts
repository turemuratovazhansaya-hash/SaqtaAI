import type { BusinessProfile, RiskResult, Transaction } from './types';
import { formatDate } from './format';

export interface Recommendation {
  id: string;
  title: string;
  text: string;
  icon: string;
}

export function generateRecommendations(
  transactions: Transaction[],
  risk: RiskResult,
  profile: BusinessProfile
): Recommendation[] {
  const recs: Recommendation[] = [];
  let id = 0;

  if (risk.level === 'high' && risk.firstRiskDate) {
    const riskIdx = transactions
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .findIndex((t) => t.date >= risk.firstRiskDate!);

    const sorted = transactions.slice().sort((a, b) => a.date.localeCompare(b.date));
    const beforeRisk = riskIdx >= 0 ? sorted.slice(0, riskIdx) : sorted;
    const afterRisk = riskIdx >= 0 ? sorted.slice(riskIdx) : [];

    // Income after risk date
    const incomeAfter = afterRisk.filter((t) => t.type === 'income');
    if (incomeAfter.length > 0) {
      recs.push({
        id: `rec-${id++}`,
        title: 'Свяжитесь с клиентом',
        text: 'Свяжитесь с клиентом и уточните дату оплаты. Если возможно, запросите частичную предоплату.',
        icon: 'phone',
      });
    }

    // Large supplier expense
    const largeSupplier = beforeRisk.find((t) => t.type === 'expense' && (t.category === 'Поставщик' || t.category === 'Закупка') && t.amount >= 100000);
    if (largeSupplier) {
      recs.push({
        id: `rec-${id++}`,
        title: 'Обсудите отсрочку с поставщиком',
        text: 'Рассмотрите возможность обсудить с поставщиком отсрочку или разделение платежа.',
        icon: 'package',
      });
    }

    // Rent and supplier close together
    const rentTxn = beforeRisk.find((t) => t.type === 'expense' && t.category === 'Аренда');
    const supplierTxn = beforeRisk.find((t) => t.type === 'expense' && (t.category === 'Поставщик' || t.category === 'Закупка'));
    if (rentTxn && supplierTxn) {
      const diff = Math.abs(new Date(rentTxn.date).getTime() - new Date(supplierTxn.date).getTime());
      if (diff <= 7 * 24 * 60 * 60 * 1000) {
        recs.push({
          id: `rec-${id++}`,
          title: 'Проверьте календарь выплат',
          text: 'Проверьте календарь: часть выплат может быть возможно перенести или разделить.',
          icon: 'calendar',
        });
      }
    }

    recs.push({
      id: `rec-${id++}`,
      title: 'Формируйте резерв',
      text: 'Постепенно формируйте резерв на обязательные платежи.',
      icon: 'shield',
    });
  } else if (risk.level === 'medium') {
    if (risk.minBalance < profile.emergencyReserve) {
      recs.push({
        id: `rec-${id++}`,
        title: 'Формируйте резерв',
        text: 'Постепенно формируйте резерв на обязательные платежи.',
        icon: 'shield',
      });
    }
    recs.push({
      id: `rec-${id++}`,
      title: 'Проверьте календарь выплат',
      text: 'Проверьте календарь: часть выплат может быть возможно перенести или разделить.',
      icon: 'calendar',
    });
  }

  // Low probability income
  const lowProbIncome = transactions.filter((t) => t.type === 'income' && t.probability === 'Низкая');
  if (lowProbIncome.length > 0) {
    recs.push({
      id: `rec-${id++}`,
      title: 'Учтите вероятность поступлений',
      text: 'Не считайте неподтверждённое поступление гарантированными деньгами.',
      icon: 'alert',
    });
  }

  // Medium probability income
  const medProbIncome = transactions.filter((t) => t.type === 'income' && t.probability === 'Средняя');
  if (medProbIncome.length > 0 && risk.level !== 'low') {
    recs.push({
      id: `rec-${id++}`,
      title: 'Уточните статус поступлений',
      text: 'Свяжитесь с клиентом и уточните дату оплаты. Если возможно, запросите частичную предоплату.',
      icon: 'phone',
    });
  }

  // Low risk - still give positive feedback
  if (risk.level === 'low' && recs.length === 0) {
    recs.push({
      id: `rec-${id++}`,
      title: 'Финансовое состояние стабильно',
      text: 'Прогноз показывает, что денег достаточно для обязательных выплат. Продолжайте отслеживать поступления и расходы.',
      icon: 'check',
    });
  }

  // Revenue reduction scenario recommendation
  recs.push({
    id: `rec-${id++}`,
    title: 'Проверьте сценарий снижения выручки',
    text: 'Проверьте необязательные расходы и план продаж на ближайший период.',
    icon: 'trending',
  });

  return recs;
}
