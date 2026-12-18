import { describe, it, expect, vi, beforeEach } from 'vitest';

const rpc = vi.fn();
const from = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'me' } } } }) },
    rpc: (...a: unknown[]) => rpc(...a),
    from: (...a: unknown[]) => from(...a),
  },
}));
import { adminDashboard, removeAccount, allLeads, accountEmail, adminDailyCounts, adminChartActivity, setAccountPaused, setBestHunter, updateAccountLead, adminTransferAccounts, transferSelectedLeads } from '@/lib/admin.functions';

const OTHER = '11111111-1111-4111-8111-111111111111';
const LEAD_ID = '22222222-2222-4222-8222-222222222222';
const SECOND_LEAD_ID = '33333333-3333-4333-8333-333333333333';
describe('Admin account permissions', () => {
  beforeEach(() => { rpc.mockReset(); from.mockReset(); });
  it('denies Best Hunter assignments to non-admins', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(setBestHunter({ data: { userId: OTHER, bestHunter: true } })).rejects.toThrow('Admin access required');
    expect(rpc).not.toHaveBeenCalledWith('admin_set_best_hunter', expect.anything());
  });
  it.each([true, false])('allows explicit Best Hunter assignment %s', async bestHunter => {
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: null, error: null });
    await setBestHunter({ data: { userId: OTHER, bestHunter } });
    expect(rpc).toHaveBeenCalledWith('admin_set_best_hunter', { _user_id: OTHER, _best_hunter: bestHunter });
  });
  it('denies pause changes from a non-admin', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(setAccountPaused({ data: { userId: OTHER, paused: true } })).rejects.toThrow('Admin access required');
    expect(rpc).not.toHaveBeenCalledWith('admin_set_account_paused', expect.anything());
  });
  it.each([true, false])('allows an admin to explicitly set pause to %s', async paused => {
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: null, error: null });
    await setAccountPaused({ data: { userId: OTHER, paused } });
    expect(rpc).toHaveBeenCalledWith('admin_set_account_paused', { _user_id: OTHER, _paused: paused });
  });
  it('denies daily account activity to a non-admin', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(adminDailyCounts()).rejects.toThrow('Admin access required');
    expect(rpc).not.toHaveBeenCalledWith('admin_daily_lead_counts');
  });
  it('reads daily additions and tick-based sent counts for an admin', async () => {
    const rows = [{ user_id: OTHER, leads_today: 4, messages_today: 2, messages_total: 8, report_day: '2026-11-07' }];
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: rows, error: null });
    await expect(adminDailyCounts()).resolves.toEqual(rows);
    expect(rpc).toHaveBeenCalledWith('admin_daily_lead_counts');
  });
  it('denies weekly chart activity to a non-admin', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(adminChartActivity()).rejects.toThrow('Admin access required');
    expect(from).not.toHaveBeenCalled();
  });
  it('denies dashboard data to a non-admin account', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(adminDashboard()).rejects.toThrow('Admin access required');
  });
  it('denies account removal to a non-admin account', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(removeAccount({ data: { userId: OTHER } })).rejects.toThrow('Admin access required');
    expect(rpc).not.toHaveBeenCalledWith('admin_remove_account', expect.anything());
  });
  it('allows an admin to remove an ordinary account', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: null, error: null });
    await expect(removeAccount({ data: { userId: OTHER } })).resolves.toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledWith('admin_remove_account', { _user_id: OTHER });
  });
  it('denies the all-leads view to a non-admin account', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(allLeads()).rejects.toThrow('Admin access required');
    expect(from).not.toHaveBeenCalled();
  });
  it('denies another account\'s workspace details to a non-admin account', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(accountEmail({ data: { userId: OTHER } })).rejects.toThrow('Admin access required');
    expect(rpc).not.toHaveBeenCalledWith('admin_list_accounts');
  });
  it('names the account whose workspace an admin is opening', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: [{ id: OTHER, email: 'member@example.com', created_at: new Date().toISOString() }], error: null });
    await expect(accountEmail({ data: { userId: OTHER } })).resolves.toBe('member@example.com');
  });
  it('loads every lead across all accounts for an admin', async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    const page1 = Array.from({ length: 1000 }, (_, i) => ({ id: `l${i}`, user_id: OTHER, serial: i, phone: null, facebook_link: 'https://facebook.com/x', verified: false, archived: false, deleted_at: null, created_at: new Date().toISOString() }));
    const page2 = [{ ...page1[0], id: 'last', serial: 1000 }];
    let call = 0;
    from.mockImplementation(() => {
      const builder = {
        select: () => builder,
        order: () => builder,
        range: () => Promise.resolve({ data: call++ === 0 ? page1 : page2, error: null }),
      };
      return builder;
    });
    const rows = await allLeads();
    expect(rows).toHaveLength(1001);
    expect(rows[1000]?.id).toBe('last');
    expect(from).toHaveBeenCalledTimes(2);
  });
  it('denies lead transfers to non-admins', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(updateAccountLead({ data: { id: LEAD_ID, action: 'transfer', targetUserId: OTHER } })).rejects.toThrow('Admin access required');
    expect(from).not.toHaveBeenCalled();
  });
  it('transfers a lead to the selected account for an admin', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null });
    const maybeSingle = vi.fn().mockResolvedValue({ data: { id: LEAD_ID }, error: null });
    const select = vi.fn(() => ({ maybeSingle }));
    const eq = vi.fn(() => ({ select }));
    const update = vi.fn(() => ({ eq }));
    from.mockReturnValue({ update });

    await expect(updateAccountLead({ data: { id: LEAD_ID, action: 'transfer', targetUserId: OTHER } })).resolves.toEqual({ ok: true });
    expect(from).toHaveBeenCalledWith('leads');
    expect(update).toHaveBeenCalledWith({ user_id: OTHER });
    expect(eq).toHaveBeenCalledWith('id', LEAD_ID);
  });
  it('loads transfer destinations only for an admin, without removed accounts', async () => {
    const accounts = [
      { id: OTHER, email: 'member@example.com', created_at: new Date().toISOString() },
      { id: SECOND_LEAD_ID, email: 'removed@example.com', created_at: new Date().toISOString() },
    ];
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: accounts, error: null });
    from.mockReturnValue({ select: () => Promise.resolve({ data: [{ user_id: OTHER, removed_at: null }, { user_id: SECOND_LEAD_ID, removed_at: '2026-12-01T00:00:00Z' }], error: null }) });
    await expect(adminTransferAccounts()).resolves.toEqual([{ id: OTHER, email: 'member@example.com' }]);
    expect(rpc).toHaveBeenLastCalledWith('admin_list_accounts');
    expect(from).toHaveBeenCalledWith('account_access');
  });
  it('denies selected-lead transfers to non-admins', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(transferSelectedLeads({ data: { leadIds: [LEAD_ID], targetUserId: OTHER } }))
      .rejects.toThrow('Admin access required');
    expect(from).not.toHaveBeenCalled();
  });
  it('transfers each selected lead to the chosen account for an admin', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null });
    const maybeSingle = vi.fn()
      .mockResolvedValueOnce({ data: { id: LEAD_ID }, error: null })
      .mockResolvedValueOnce({ data: { id: SECOND_LEAD_ID }, error: null });
    const select = vi.fn(() => ({ maybeSingle }));
    const eq = vi.fn(() => ({ select }));
    const update = vi.fn(() => ({ eq }));
    from.mockReturnValue({ update });

    await expect(transferSelectedLeads({ data: { leadIds: [LEAD_ID, SECOND_LEAD_ID], targetUserId: OTHER } }))
      .resolves.toEqual({ transferred: 2 });
    expect(from).toHaveBeenCalledTimes(2);
    expect(update).toHaveBeenNthCalledWith(1, { user_id: OTHER });
    expect(update).toHaveBeenNthCalledWith(2, { user_id: OTHER });
    expect(eq).toHaveBeenNthCalledWith(1, 'id', LEAD_ID);
    expect(eq).toHaveBeenNthCalledWith(2, 'id', SECOND_LEAD_ID);
  });
  it('does not retry or continue a selected-lead transfer after a failed update', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null });
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: { message: 'permission denied' } });
    const select = vi.fn(() => ({ maybeSingle }));
    const eq = vi.fn(() => ({ select }));
    const update = vi.fn(() => ({ eq }));
    from.mockReturnValue({ update });

    await expect(transferSelectedLeads({ data: { leadIds: [LEAD_ID, SECOND_LEAD_ID], targetUserId: OTHER } }))
      .rejects.toThrow('permission denied');
    expect(from).toHaveBeenCalledTimes(1);
  });
});
