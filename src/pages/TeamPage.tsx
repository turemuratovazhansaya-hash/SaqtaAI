import { useState } from 'react';
import { Check, Copy, KeyRound, Plus, ShieldCheck, Users, X } from 'lucide-react';
import type { Lang } from '@/types';
import { t } from '@/i18n';
import { formatDateTime } from '@/format';
import type { Store } from '@/store';

interface Props {
  store: Store;
  lang: Lang;
}

const ROLES = ['Владелец', 'Бухгалтер', 'Сотрудник', 'Наблюдатель'];

const PERMISSIONS: Record<string, { view: boolean; edit: boolean; delete: boolean; invite: boolean; report: boolean }> = {
  'Владелец': { view: true, edit: true, delete: true, invite: true, report: true },
  'Бухгалтер': { view: true, edit: true, delete: false, invite: false, report: true },
  'Сотрудник': { view: true, edit: false, delete: false, invite: false, report: false },
  'Наблюдатель': { view: true, edit: false, delete: false, invite: false, report: false },
};

const PERMISSION_LABELS = [
  { key: 'view', label: 'Просмотр' },
  { key: 'edit', label: 'Редактирование' },
  { key: 'delete', label: 'Удаление' },
  { key: 'invite', label: 'Приглашения' },
  { key: 'report', label: 'Отчёты' },
] as const;

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'SAQTA-';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function TeamPage({ store, lang }: Props) {
  const { invitations, addInvitation, members, canInvite } = store;
  const [selectedRole, setSelectedRole] = useState('Бухгалтер');
  const [expiryDays, setExpiryDays] = useState('7');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  function handleCreateCode() {
    const code = generateCode();
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + Number(expiryDays));
    addInvitation({
      code,
      role: selectedRole,
      expiry: expiryDate.toISOString(),
      createdAt: new Date().toISOString(),
    });
  }

  function handleCopy(code: string) {
    try {
      navigator.clipboard?.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-navy-500">{t(lang, 'team')}</h2>
        <p className="text-navy-200 mt-1">{t(lang, 'teamLabel')}</p>
      </div>

      {/* Demo label */}
      <div className="card p-4 bg-warning-50 border border-warning-200 animate-fade-in">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-warning-600" />
          <p className="text-sm font-medium text-warning-700">{t(lang, 'teamLabel')}</p>
        </div>
      </div>

      {/* Team members */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <Users size={20} className="text-teal-600" />
          <h3 className="section-title">{t(lang, 'teamMembers')}</h3>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-navy-200 py-8 text-center bg-navy-50 rounded-xl">
            В команде пока только вы. Создайте код приглашения, чтобы пригласить коллег.
          </p>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-3 bg-navy-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
                  {member.name.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-navy-500">{member.name || member.email || 'Участник'}</p>
                  <p className="text-xs text-navy-200">{member.email || 'Email не указан'}</p>
                </div>
                <span className={`badge ${member.isOwner ? 'bg-teal-50 text-teal-700' : 'bg-navy-100 text-navy-400'}`}>
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Permissions table */}
      <div className="card p-6 animate-fade-in">
        <h3 className="section-title mb-4">{t(lang, 'permissions')}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-navy-200 border-b border-navy-100">
                <th className="font-semibold py-2 pr-4">{t(lang, 'role')}</th>
                {PERMISSION_LABELS.map((p) => (
                  <th key={p.key} className="font-semibold py-2 px-3 text-center">{p.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLES.map((role) => {
                const perms = PERMISSIONS[role];
                return (
                  <tr key={role} className="border-b border-navy-50 last:border-0">
                    <td className="py-3 pr-4 font-semibold text-navy-500">{role}</td>
                    {PERMISSION_LABELS.map((p) => (
                      <td key={p.key} className="py-3 px-3 text-center">
                        {perms[p.key] ? (
                          <Check size={18} className="text-success-500 mx-auto" />
                        ) : (
                          <X size={18} className="text-navy-100 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create invitation */}
      {canInvite && (
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <KeyRound size={20} className="text-teal-600" />
          <h3 className="section-title">{t(lang, 'createInvite')}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="label">{t(lang, 'role')}</label>
            <select
              className="input"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t(lang, 'expiry')} (дней)</label>
            <input
              className="input"
              type="number"
              min="1"
              max="30"
              value={expiryDays}
              onChange={(e) => setExpiryDays(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <button onClick={handleCreateCode} className="btn-primary w-full">
              <Plus size={20} />
              {t(lang, 'createInvite')}
            </button>
          </div>
        </div>

        {/* Active codes */}
        <div className="mt-4">
          <h4 className="font-semibold text-navy-500 mb-3">{t(lang, 'activeCodes')}</h4>
          {invitations.length === 0 ? (
            <p className="text-sm text-navy-200 py-4 text-center bg-navy-50 rounded-xl">Кодов приглашений пока нет</p>
          ) : (
            <div className="space-y-2">
              {invitations.map((inv) => (
                <div key={inv.code} className="flex items-center justify-between bg-navy-50 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                      <KeyRound size={18} />
                    </div>
                    <div>
                      <p className="font-mono font-bold text-navy-500">{inv.code}</p>
                      <p className="text-xs text-navy-200">
                        {inv.role} · до {formatDateTime(inv.expiry)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy(inv.code)}
                    className="btn-ghost text-sm text-teal-600"
                  >
                    {copiedCode === inv.code ? <Check size={18} /> : <Copy size={18} />}
                    {copiedCode === inv.code ? 'Скопировано' : t(lang, 'copyCode')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
