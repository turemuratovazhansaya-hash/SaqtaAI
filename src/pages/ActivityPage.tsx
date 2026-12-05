import { useMemo, useState } from 'react';
import { Activity, Filter } from 'lucide-react';
import type { Lang } from '@/types';
import { t } from '@/i18n';
import { formatDateTime } from '@/format';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

export function ActivityPage({ store, lang }: Props) {
  const { activities } = store;
  const [filterUser, setFilterUser] = useState('all');

  const users = useMemo(() => {
    const set = new Set<string>();
    activities.forEach((a) => set.add(a.user));
    return Array.from(set);
  }, [activities]);

  const filtered = useMemo(() => {
    if (filterUser === 'all') return activities;
    return activities.filter((a) => a.user === filterUser);
  }, [activities, filterUser]);

  const roleColors: Record<string, string> = {
    'Владелец': 'bg-teal-50 text-teal-700',
    'Бухгалтер': 'bg-navy-100 text-navy-500',
    'Сотрудник': 'bg-warning-50 text-warning-700',
    'Наблюдатель': 'bg-navy-50 text-navy-300',
    'Система': 'bg-danger-50 text-danger-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'activityLog')}</h2>
        <p className="text-navy-200 mt-1">История действий в системе</p>
      </div>

      {/* Demo label */}
      <div className="card p-4 bg-warning-50 border border-warning-200 animate-fade-in">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-warning-600" />
          <p className="text-sm font-medium text-warning-700">Демонстрационный журнал действий</p>
        </div>
      </div>

      {/* Filter */}
      <div className="card p-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-navy-200" />
          <select
            className="input py-2 max-w-xs"
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
          >
            <option value="all">{t(lang, 'all')}</option>
            {users.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity list */}
      <div className="card p-6 animate-fade-in">
        {filtered.length === 0 ? (
          <p className="text-navy-200 text-sm py-8 text-center">Записей нет</p>
        ) : (
          <div className="space-y-1">
            {filtered.map((act, idx) => (
              <div key={act.id} className="relative flex gap-4 pb-4 last:pb-0">
                {/* Timeline line */}
                {idx < filtered.length - 1 && (
                  <div className="absolute left-[19px] top-10 bottom-0 w-px bg-navy-50" />
                )}
                {/* Avatar */}
                <div className="relative z-10 w-10 h-10 rounded-full bg-navy-50 text-navy-300 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold">{act.user.charAt(0)}</span>
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-navy-500 text-sm">{act.user}</span>
                    <span className={`badge text-xs ${roleColors[act.role] ?? 'bg-navy-50 text-navy-300'}`}>
                      {act.role}
                    </span>
                    <span className="text-xs text-navy-200">{formatDateTime(act.timestamp)}</span>
                  </div>
                  <p className="text-sm text-navy-400">{act.action}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
