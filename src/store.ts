import { useCallback, useEffect, useState } from 'react';
import type { ActivityRecord, BusinessProfile, InvitationCode, TeamMember, Transaction } from './types';
import { createDemoTransactions, DEMO_BUSINESS } from './demoData';
import { today } from './format';
import { supabase } from './supabaseClient';

interface StoreData {
  business: BusinessProfile;
  transactions: Transaction[];
  invitations: InvitationCode[];
  activities: ActivityRecord[];
  members: TeamMember[];
  currentRole: string;
  initialized: boolean;
}

function createDemoStoreData(): StoreData {
  const now = new Date().toISOString();
  return {
    business: { ...DEMO_BUSINESS },
    transactions: createDemoTransactions(),
    invitations: [],
    activities: [
      { id: 'act-seed-1', user: 'Владелец', role: 'Владелец', action: 'Система загружена с демо-данными.', timestamp: now },
      { id: 'act-seed-2', user: 'Система', role: 'Система', action: 'Система выявила риск кассового разрыва.', timestamp: now },
    ],
    members: [],
    currentRole: 'Владелец',
    initialized: true,
  };
}

const EMPTY_DATA: StoreData = {
  business: { ...DEMO_BUSINESS },
  transactions: [],
  invitations: [],
  activities: [],
  members: [],
  currentRole: '',
  initialized: false,
};

function mapProfile(row: Record<string, unknown>): BusinessProfile {
  return {
    name: String(row.name ?? ''),
    category: String(row.category ?? ''),
    city: String(row.city ?? ''),
    employees: Number(row.employees ?? 0),
    currentBalance: Number(row.current_balance ?? 0),
    averageMonthlyRevenue: Number(row.average_monthly_revenue ?? 0),
    fixedMonthlyCosts: Number(row.fixed_monthly_costs ?? 0),
    emergencyReserve: Number(row.emergency_reserve ?? 0),
    hasLoan: Boolean(row.has_loan),
    hasReceivables: Boolean(row.has_receivables),
  };
}

function mapTransaction(row: Record<string, unknown>): Transaction {
  return {
    id: String(row.id),
    type: row.type as Transaction['type'],
    category: row.category as Transaction['category'],
    description: String(row.description ?? ''),
    amount: Number(row.amount ?? 0),
    date: String(row.date ?? today()),
    status: row.status as Transaction['status'],
    probability: (row.probability as Transaction['probability']) ?? undefined,
  };
}

function mapActivity(row: Record<string, unknown>): ActivityRecord {
  return {
    id: String(row.id),
    user: String(row.user_name ?? ''),
    role: String(row.role ?? ''),
    action: String(row.action ?? ''),
    timestamp: String(row.timestamp ?? ''),
  };
}

function mapInvitation(row: Record<string, unknown>): InvitationCode {
  return {
    code: String(row.code ?? ''),
    role: String(row.role ?? ''),
    expiry: String(row.expiry ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}

function mapMember(row: Record<string, unknown>): TeamMember {
  return {
    id: String(row.id ?? ''),
    name: String(row.user_name ?? ''),
    email: String(row.user_email ?? ''),
    role: String(row.role ?? ''),
    isOwner: String(row.role ?? '') === 'Владелец',
  };
}

const ROLE_PERMISSIONS: Record<string, { canAdd: boolean; canEdit: boolean; canDelete: boolean; canInvite: boolean; canEditProfile: boolean; canReset: boolean }> = {
  'Владелец': { canAdd: true, canEdit: true, canDelete: true, canInvite: true, canEditProfile: true, canReset: true },
  'Бухгалтер': { canAdd: true, canEdit: true, canDelete: false, canInvite: false, canEditProfile: false, canReset: false },
  'Сотрудник': { canAdd: false, canEdit: false, canDelete: false, canInvite: false, canEditProfile: false, canReset: false },
  'Наблюдатель': { canAdd: false, canEdit: false, canDelete: false, canInvite: false, canEditProfile: false, canReset: false },
};

export function useStore(demoMode: boolean) {
  const [data, setData] = useState<StoreData>(() => (demoMode ? createDemoStoreData() : EMPTY_DATA));
  const [loading, setLoading] = useState(!demoMode);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    // Load profile to find workspace_id
    const { data: profileRow } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    const profileData = profileRow as Record<string, unknown> | null;
    const workspaceId = profileData?.workspace_id as string | null;

    let business = EMPTY_DATA.business;
    let transactions: Transaction[] = [];
    let initialized = false;
    let members: TeamMember[] = [];
    let currentRole = '';

    if (workspaceId) {
      // Load workspace business data
      const { data: wsRow } = await supabase.from('workspaces').select('*').eq('id', workspaceId).maybeSingle();
      if (wsRow) {
        business = mapProfile(wsRow as Record<string, unknown>);
        initialized = true;
      }

      // Load transactions for this workspace
      const { data: txRows } = await supabase.from('transactions').select('*').eq('workspace_id', workspaceId).order('date', { ascending: true });
      if (txRows && txRows.length > 0) {
        transactions = txRows.map((r) => mapTransaction(r as Record<string, unknown>));
      }

      // Load invitations for this workspace
      const { data: invRows } = await supabase.from('invitations').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false });

      // Load activities for this workspace
      const { data: actRows } = await supabase.from('activities').select('*').eq('workspace_id', workspaceId).order('timestamp', { ascending: false });
      const activities: ActivityRecord[] = actRows ? actRows.map((r) => mapActivity(r as Record<string, unknown>)) : [];

      // Load workspace members
      const { data: memberRows } = await supabase.from('workspace_members').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: true });
      members = memberRows ? memberRows.map((r) => mapMember(r as Record<string, unknown>)) : [];

      // Determine current user's role
      const myMember = members.find((m) => m.id === user.id || (memberRows as Record<string, unknown>[] | null)?.find((r) => r.user_id === user.id));
      currentRole = myMember?.role ?? 'Владелец';

      const invitations: InvitationCode[] = invRows ? invRows.map((r) => mapInvitation(r as Record<string, unknown>)) : [];

      setData({ business, transactions, invitations, activities, members, currentRole, initialized: true });
      setLoading(false);
      return;
    }

    // No workspace yet — check if profile exists (legacy user)
    if (profileData) {
      business = mapProfile(profileData);
      initialized = true;
      currentRole = 'Владелец';
    }

    // Fall back to user_id-scoped queries
    const [txRes, invRes, actRes] = await Promise.all([
      supabase.from('transactions').select('*').eq('user_id', user.id).order('date', { ascending: true }),
      supabase.from('invitations').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('activities').select('*').eq('user_id', user.id).order('timestamp', { ascending: false }),
    ]);

    if (txRes.data && txRes.data.length > 0) {
      transactions = txRes.data.map((r) => mapTransaction(r as Record<string, unknown>));
    }

    const activities: ActivityRecord[] = actRes.data ? actRes.data.map((r) => mapActivity(r as Record<string, unknown>)) : [];
    const invitations: InvitationCode[] = invRes.data ? invRes.data.map((r) => mapInvitation(r as Record<string, unknown>)) : [];

    setData({ business, transactions, invitations, activities, members, currentRole, initialized: true });
    setLoading(false);
  }

  useEffect(() => {
    if (demoMode) {
      setData(createDemoStoreData());
      setLoading(false);
    } else {
      (async () => { await loadData(); })();
    }
  }, [demoMode]);

  async function logActivity(action: string, user = 'Владелец', role = 'Владелец') {
    if (demoMode) return;
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const { data: profileRow } = await supabase.from('profiles').select('workspace_id').eq('id', authUser.id).maybeSingle();
    const wsId = (profileRow as Record<string, unknown> | null)?.workspace_id as string | null;

    await supabase.from('activities').insert({
      user_id: authUser.id,
      user_name: user,
      role,
      action,
      workspace_id: wsId ?? null,
    });
  }

  const updateBusiness = useCallback(async (updates: Partial<BusinessProfile>) => {
    setData((prev) => ({ ...prev, business: { ...prev.business, ...updates } }));
    if (demoMode) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileRow } = await supabase.from('profiles').select('workspace_id').eq('id', user.id).maybeSingle();
    const wsId = (profileRow as Record<string, unknown> | null)?.workspace_id as string | null;

    if (wsId) {
      const wsPayload: Record<string, unknown> = {
        name: updates.name,
        category: updates.category,
        city: updates.city,
        employees: updates.employees,
        current_balance: updates.currentBalance,
        average_monthly_revenue: updates.averageMonthlyRevenue,
        fixed_monthly_costs: updates.fixedMonthlyCosts,
        emergency_reserve: updates.emergencyReserve,
        has_loan: updates.hasLoan,
        has_receivables: updates.hasReceivables,
        updated_at: new Date().toISOString(),
      };
      Object.keys(wsPayload).forEach((k) => wsPayload[k] === undefined && delete wsPayload[k]);
      await supabase.from('workspaces').update(wsPayload).eq('id', wsId);
    }

    const profilePayload: Record<string, unknown> = {
      id: user.id,
      name: updates.name,
      category: updates.category,
      city: updates.city,
      employees: updates.employees,
      current_balance: updates.currentBalance,
      average_monthly_revenue: updates.averageMonthlyRevenue,
      fixed_monthly_costs: updates.fixedMonthlyCosts,
      emergency_reserve: updates.emergencyReserve,
      has_loan: updates.hasLoan,
      has_receivables: updates.hasReceivables,
      updated_at: new Date().toISOString(),
    };
    Object.keys(profilePayload).forEach((k) => profilePayload[k] === undefined && delete profilePayload[k]);
    await supabase.from('profiles').upsert(profilePayload);
  }, [demoMode]);

  const addTransaction = useCallback(async (tx: Omit<Transaction, 'id'>) => {
    if (demoMode) {
      const newTx: Transaction = { ...tx, id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
      setData((prev) => ({ ...prev, transactions: [...prev.transactions, newTx] }));
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileRow } = await supabase.from('profiles').select('workspace_id').eq('id', user.id).maybeSingle();
    const wsId = (profileRow as Record<string, unknown> | null)?.workspace_id as string | null;

    const { data: inserted } = await supabase.from('transactions').insert({
      user_id: user.id,
      workspace_id: wsId ?? null,
      type: tx.type,
      category: tx.category,
      description: tx.description,
      amount: tx.amount,
      date: tx.date,
      status: tx.status,
      probability: tx.probability ?? null,
    }).select().single();

    if (inserted) {
      const newTx = mapTransaction(inserted as Record<string, unknown>);
      setData((prev) => ({ ...prev, transactions: [...prev.transactions, newTx] }));
      await logActivity(`Владелец добавил ${tx.type === 'income' ? 'поступление' : 'выплату'} «${tx.description}» на ${tx.amount.toLocaleString('ru-RU')} ₸.`);
    }
  }, [demoMode]);

  const updateTransaction = useCallback(async (id: string, updates: Partial<Transaction>) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
    if (demoMode) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const payload: Record<string, unknown> = {};
    if (updates.type !== undefined) payload.type = updates.type;
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.amount !== undefined) payload.amount = updates.amount;
    if (updates.date !== undefined) payload.date = updates.date;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.probability !== undefined) payload.probability = updates.probability;

    await supabase.from('transactions').update(payload).eq('id', id);
    const tx = data.transactions.find((t) => t.id === id);
    if (tx) await logActivity(`Владелец изменил операцию «${tx.description}».`);
  }, [demoMode, data.transactions]);

  const deleteTransaction = useCallback(async (id: string) => {
    const tx = data.transactions.find((t) => t.id === id);
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    if (demoMode) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('transactions').delete().eq('id', id);
    if (tx) await logActivity(`Владелец удалил операцию «${tx.description}».`);
  }, [demoMode, data.transactions]);

  const addInvitation = useCallback(async (code: InvitationCode) => {
    setData((prev) => ({ ...prev, invitations: [code, ...prev.invitations] }));
    if (demoMode) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileRow } = await supabase.from('profiles').select('workspace_id').eq('id', user.id).maybeSingle();
    const wsId = (profileRow as Record<string, unknown> | null)?.workspace_id as string | null;

    await supabase.from('invitations').insert({
      user_id: user.id,
      workspace_id: wsId ?? null,
      code: code.code,
      role: code.role,
      expiry: code.expiry,
    });
  }, [demoMode]);

  const addActivity = useCallback(async (action: string, user = 'Владелец', role = 'Владелец') => {
    setData((prev) => ({
      ...prev,
      activities: [
        { id: `act-${Date.now()}`, user, role, action, timestamp: new Date().toISOString() },
        ...prev.activities,
      ],
    }));
    if (!demoMode) await logActivity(action, user, role);
  }, [demoMode]);

  const resetDemo = useCallback(async () => {
    if (demoMode) {
      setData(createDemoStoreData());
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileRow } = await supabase.from('profiles').select('workspace_id').eq('id', user.id).maybeSingle();
    const wsId = (profileRow as Record<string, unknown> | null)?.workspace_id as string | null;

    if (wsId) {
      await Promise.all([
        supabase.from('transactions').delete().eq('workspace_id', wsId),
        supabase.from('invitations').delete().eq('workspace_id', wsId),
        supabase.from('activities').delete().eq('workspace_id', wsId),
      ]);
    } else {
      await Promise.all([
        supabase.from('transactions').delete().eq('user_id', user.id),
        supabase.from('invitations').delete().eq('user_id', user.id),
        supabase.from('activities').delete().eq('user_id', user.id),
      ]);
    }

    const demoTxs = createDemoTransactions();
    for (const tx of demoTxs) {
      await supabase.from('transactions').insert({
        user_id: user.id,
        workspace_id: wsId ?? null,
        type: tx.type,
        category: tx.category,
        description: tx.description,
        amount: tx.amount,
        date: tx.date,
        status: tx.status,
        probability: tx.probability ?? null,
      });
    }
    const seedActivities = [
      { user_id: user.id, workspace_id: wsId ?? null, user_name: 'Владелец', role: 'Владелец', action: 'Система загружена с демо-данными.' },
      { user_id: user.id, workspace_id: wsId ?? null, user_name: 'Система', role: 'Система', action: 'Система выявила риск кассового разрыва.' },
    ];
    for (const act of seedActivities) {
      await supabase.from('activities').insert(act);
    }
    await loadData();
  }, [demoMode]);

  const perms = ROLE_PERMISSIONS[data.currentRole] ?? ROLE_PERMISSIONS['Владелец'];

  return {
    business: data.business,
    transactions: data.transactions,
    invitations: data.invitations,
    activities: data.activities,
    members: data.members,
    currentRole: data.currentRole,
    canAdd: demoMode || perms.canAdd,
    canEdit: demoMode || perms.canEdit,
    canDelete: demoMode || perms.canDelete,
    canInvite: demoMode || perms.canInvite,
    canEditProfile: demoMode || perms.canEditProfile,
    canReset: demoMode || perms.canReset,
    initialized: data.initialized,
    loading,
    updateBusiness,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addInvitation,
    addActivity,
    resetDemo,
    reload: loadData,
  };
}

export type Store = ReturnType<typeof useStore>;
