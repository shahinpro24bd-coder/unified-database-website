// Admin data access runs from the browser against database functions and
// admin-only row policies, so it needs no server secrets and works on any host.
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';

type Opts<T = undefined> = T extends undefined ? { signal?: AbortSignal } | void : { data: T; signal?: AbortSignal };

async function requireAdmin() {
  const { data: { session } } = await supabase.auth.getSession();
  const uid = session?.user.id;
  if (!uid) throw new Error('Please sign in again');
  const { data, error } = await supabase.rpc('has_role', { _user_id: uid, _role: 'admin' });
  if (error || !data) throw new Error('Admin access required');
  return uid;
}

export async function adminDashboard(opts?: Opts) {
  const signal = opts ? opts.signal : undefined;
  const selfId = await requireAdmin();
  let req = supabase.rpc('admin_list_accounts');
  if (signal) req = req.abortSignal(signal);
  const { data: users, error } = await req;
  if (error) throw new Error(error.message);
   let accessRequest = supabase.from('account_access').select('user_id,paused,removed_at,best_hunter');
  if (signal) accessRequest = accessRequest.abortSignal(signal);
  const { data: accessRows, error: accessError } = await accessRequest;
  if (accessError) throw new Error(accessError.message);
   const access = new Map((accessRows ?? []).map(row => [row.user_id, row]));
   const accounts = (users ?? []).map(u => ({ id: u.id, email: u.email, createdAt: u.created_at, paused: access.get(u.id)?.paused ?? false, removedAt: access.get(u.id)?.removed_at ?? null, bestHunter: access.get(u.id)?.best_hunter ?? false }));
  const activity: { id: string; user_id: string; added_at: string }[] = [];
  for (let start = 0; ; start += 1000) {
    let q = supabase.from('lead_activity').select('id,user_id,added_at').order('added_at', { ascending: false }).order('id').range(start, start + 999);
    if (signal) q = q.abortSignal(signal);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    activity.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return { accounts, activity, selfId };
}

export async function removeAccount({ data }: { data: { userId: string } }) {
  const { userId } = z.object({ userId: z.string().uuid() }).parse(data);
  await requireAdmin();
  const { error } = await supabase.rpc('admin_remove_account', { _user_id: userId });
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function adminDailyCounts(opts?: Opts) {
  const signal = opts ? opts.signal : undefined;
  await requireAdmin();
  let req = supabase.rpc('admin_daily_lead_counts');
  if (signal) req = req.abortSignal(signal);
  const { data, error } = await req;
  if (error) throw new Error(error.message);
  return data ?? [];
}

// Raw lead/message timestamps for the admin weekly chart (last 31 days;
// the chart buckets them into Asia/Dhaka days and trims to 7/30).
export async function adminChartActivity(opts?: Opts) {
  const signal = opts ? opts.signal : undefined;
  await requireAdmin();
  const cutoff = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
  const collect = async (table: 'lead_activity' | 'leads', column: 'added_at' | 'message_sent_at') => {
    const events: { user_id: string; at: string }[] = [];
    for (let start = 0; ; start += 1000) {
      let q = supabase.from(table).select(`user_id,${column}`).gte(column, cutoff).order(column).range(start, start + 999);
      if (signal) q = q.abortSignal(signal);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      for (const row of (data ?? []) as unknown as Record<string, string | null>[]) {
        if (row.user_id && row[column]) events.push({ user_id: row.user_id, at: row[column] as string });
      }
      if (!data || data.length < 1000) break;
    }
    return events;
  };
  const [leads, messages] = await Promise.all([
    collect('lead_activity', 'added_at'),
    collect('leads', 'message_sent_at'),
  ]);
  return { leads, messages };
}

export async function createAccount({ data }: { data: { email: string; password: string } }) {
  const v = z.object({ email: z.string().email(), password: z.string().min(6) }).parse(data);
  await requireAdmin();
  const { error } = await supabase.rpc('admin_create_account', { _email: v.email, _password: v.password });
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function setAccountPaused({ data }: { data: { userId: string; paused: boolean } }) {
  const v = z.object({ userId: z.string().uuid(), paused: z.boolean() }).parse(data);
  await requireAdmin();
  const { error } = await supabase.rpc('admin_set_account_paused', { _user_id: v.userId, _paused: v.paused });
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function setBestHunter({ data }: { data: { userId: string; bestHunter: boolean } }) {
  const v = z.object({ userId: z.string().uuid(), bestHunter: z.boolean() }).parse(data);
  await requireAdmin();
  const { error } = await supabase.rpc('admin_set_best_hunter', { _user_id: v.userId, _best_hunter: v.bestHunter });
  if (error) throw new Error(error.message);
  return { ok: true };
}

// Name shown in the "viewing as" banner; the admin-checked RPC keeps it admin-only.
export async function accountEmail({ data, signal }: { data: { userId: string }; signal?: AbortSignal }) {
  const { userId } = z.object({ userId: z.string().uuid() }).parse(data);
  await requireAdmin();
  let req = supabase.rpc('admin_list_accounts');
  if (signal) req = req.abortSignal(signal);
  const { data: rows, error } = await req;
  if (error) throw new Error(error.message);
  return (rows ?? []).find(r => r.id === userId)?.email ?? 'Unknown account';
}

export async function allLeads(opts?: Opts) {
  const signal = opts ? opts.signal : undefined;
  await requireAdmin();
  const rows: { id: string; user_id: string; serial: number; phone: string | null; facebook_link: string; verified: boolean; archived: boolean; deleted_at: string | null; created_at: string }[] = [];
  for (let start = 0; ; start += 1000) {
    let q = supabase.from('leads').select('id,user_id,serial,phone,facebook_link,verified,archived,deleted_at,created_at').order('created_at', { ascending: false }).range(start, start + 999);
    if (signal) q = q.abortSignal(signal);
    const { data: page, error } = await q;
    if (error) throw new Error(error.message);
    rows.push(...(page ?? []));
    if (!page || page.length < 1000) break;
  }
  return rows;
}

export async function adminTransferAccounts(opts?: Opts) {
  const signal = opts ? opts.signal : undefined;
  await requireAdmin();
  let req = supabase.rpc('admin_list_accounts');
  if (signal) req = req.abortSignal(signal);
  const { data, error } = await req;
  if (error) throw new Error(error.message);
  let accessRequest = supabase.from('account_access').select('user_id,removed_at');
  if (signal) accessRequest = accessRequest.abortSignal(signal);
  const { data: accessRows, error: accessError } = await accessRequest;
  if (accessError) throw new Error(accessError.message);
  const removedIds = new Set((accessRows ?? []).filter(row => row.removed_at).map(row => row.user_id));
  return (data ?? []).filter(account => !removedIds.has(account.id)).map(account => ({ id: account.id, email: account.email }));
}

export async function transferSelectedLeads({ data }: { data: { leadIds: string[]; targetUserId: string } }) {
  const v = z.object({
    leadIds: z.array(z.string().uuid()).min(1),
    targetUserId: z.string().uuid(),
  }).parse(data);
  if (new Set(v.leadIds).size !== v.leadIds.length) throw new Error('Some selected leads were duplicated. Refresh and try again.');
  await requireAdmin();

  let transferred = 0;
  for (const id of v.leadIds) {
    const { data: lead, error } = await supabase.from('leads')
      .update({ user_id: v.targetUserId })
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error || !lead) {
      const cause = error?.message ?? 'A selected lead was not found.';
      if (transferred > 0) {
        throw new Error(`Transfer stopped after ${transferred} lead${transferred === 1 ? '' : 's'}. The list is refreshing; check before retrying. ${cause}`);
      }
      throw new Error(cause);
    }
    transferred += 1;
  }
  return { transferred };
}

export async function updateAccountLead({ data }: { data: { id: string; action: 'verify' | 'unverify' | 'archive' | 'unarchive' | 'trash' | 'restore' | 'delete' | 'phone' | 'transfer'; phone?: string; targetUserId?: string } }) {
  const v = z.object({
    id: z.string().uuid(),
    action: z.enum(['verify', 'unverify', 'archive', 'unarchive', 'trash', 'restore', 'delete', 'phone', 'transfer']),
    phone: z.string().max(50).optional(),
    targetUserId: z.string().uuid().optional(),
  }).parse(data);
  await requireAdmin();
  if (v.action === 'transfer') {
    if (!v.targetUserId) throw new Error('Choose a destination account');
    const { data: lead, error } = await supabase.from('leads')
      .update({ user_id: v.targetUserId })
      .eq('id', v.id)
      .select('id')
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!lead) throw new Error('Lead not found');
    return { ok: true };
  }
  const patch = {
    verify: { verified: true }, unverify: { verified: false }, archive: { archived: true }, unarchive: { archived: false },
    trash: { deleted_at: new Date().toISOString() }, restore: { deleted_at: null }, phone: { phone: v.phone || null }, delete: {},
  }[v.action];
  const q = supabase.from('leads');
  const { error } = v.action === 'delete' ? await q.delete().eq('id', v.id) : await q.update(patch).eq('id', v.id);
  if (error) throw new Error(error.message);
  return { ok: true };
}
