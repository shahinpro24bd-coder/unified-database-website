import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, RotateCcw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { adminChartActivity } from '@/lib/admin.functions';
import { dailySeries, hunterPeriodTotals } from '@/lib/admin-weekly-chart';
import { selectableAccounts, type DirectoryAccount } from '@/lib/account-directory';
import { boundedRequest, recoveryQueryOptions } from '@/lib/request-recovery';

export function AdminWeeklyChart({ accounts, selfId }: { accounts: DirectoryAccount[]; selfId: string }) {
  const [days, setDays] = useState<7 | 30>(7);
  const [hunter, setHunter] = useState('all');
  const query = useQuery({
    ...recoveryQueryOptions, queryKey: ['admin-chart-activity'],
    queryFn: ({ signal }) => boundedRequest(s => adminChartActivity({ signal: s }), undefined, signal),
    refetchInterval: 60_000,
  });
  const choices = useMemo(() => selectableAccounts(accounts, selfId), [accounts, selfId]);
  useEffect(() => {
    if (hunter !== 'all' && !choices.some(a => a.id === hunter)) setHunter('all');
  }, [choices, hunter]);
  const leads = query.data?.leads ?? [];
  const messages = query.data?.messages ?? [];
  const series = useMemo(() => dailySeries(leads, messages, days, hunter), [leads, messages, days, hunter]);
  const totals = series.reduce((sum, d) => ({ leads: sum.leads + d.leads, messages: sum.messages + d.messages }), { leads: 0, messages: 0 });
  const bestDay = series.reduce((best, d) => (d.leads > (best?.leads ?? -1) ? d : best), series[0]);
  const compare = useMemo(() => hunterPeriodTotals(leads, messages, days)
    .filter(row => choices.some(a => a.id === row.user_id)), [leads, messages, days, choices]);
  const name = (id: string) => accounts.find(a => a.id === id)?.email.split('@')[0] ?? 'Unknown';
  return <section id="weekly-chart" className="mb-10 border-b pb-8" aria-label="Weekly leads and messages chart">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><BarChart3 className="size-5" /> Leads & messages chart</h2>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-48"><Select value={hunter} onValueChange={setHunter}><SelectTrigger aria-label="Filter chart hunter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All hunters</SelectItem>{choices.map(a => <SelectItem key={a.id} value={a.id}>{name(a.id)}</SelectItem>)}</SelectContent></Select></div>
        {([7, 30] as const).map(d => <Button key={d} variant={days === d ? 'secondary' : 'outline'} aria-pressed={days === d} onClick={() => setDays(d)}>Last {d} days</Button>)}
        <Button variant="ghost" size="icon" title="Refresh chart" aria-label="Refresh chart" disabled={query.isFetching} onClick={() => query.refetch()}><RotateCcw className={query.isFetching ? 'size-4 animate-spin' : 'size-4'} /></Button>
      </div>
    </div>
    {query.isError && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3"><p className="text-sm text-destructive">{query.data ? 'Update hoyni; ager chart dekhano hocche.' : 'Chart load hoyni.'}</p><Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button></div>}
    {query.isPending ? <p className="py-8 text-muted-foreground">Loading chart…</p> : <>
      <div className="mb-5 grid grid-cols-2 gap-5 border-y py-5 sm:grid-cols-4">
        {[['Leads added', totals.leads], ['Messages sent', totals.messages], ['Daily average leads', Math.round((totals.leads / days) * 10) / 10], ['Best day leads', bestDay?.leads ?? 0]].map(([label, value]) => <div key={label}><p className="text-xs text-muted-foreground">{label} · {days} days</p><p className="mt-1 text-2xl font-semibold tabular-nums">{Number(value).toLocaleString('en-US')}</p></div>)}
      </div>
      <div className="h-80 w-full" role="img" aria-label={`Bar chart of leads added and messages sent per day for the last ${days} days`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={days === 30 ? 2 : 0} angle={days === 30 ? -35 : 0} textAnchor={days === 30 ? 'end' : 'middle'} height={days === 30 ? 56 : 30} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="leads" name="Leads added" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="messages" name="Messages sent" fill="var(--chart-4)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <h3 className="mb-3 mt-8 font-display text-lg font-semibold">Hunter compare · last {days} days</h3>
      {compare.length === 0 ? <p className="py-4 text-sm text-muted-foreground">Ei somoye kono lead/message nai.</p> :
      <div className="overflow-x-auto"><table className="w-full text-left text-sm" aria-label="Hunter comparison"><thead><tr className="border-b text-muted-foreground"><th className="py-2">Hunter</th><th className="whitespace-nowrap text-right">Leads</th><th className="whitespace-nowrap text-right">Messages</th><th className="whitespace-nowrap text-right">Sent %</th></tr></thead><tbody>{compare.map(row => <tr key={row.user_id} className="border-b"><td className="whitespace-nowrap py-2 pr-4 font-medium">{name(row.user_id)}</td><td className="text-right tabular-nums">{row.leads}</td><td className="text-right tabular-nums">{row.messages}</td><td className="text-right tabular-nums">{row.leads > 0 ? `${Math.round((row.messages / row.leads) * 100)}%` : '—'}</td></tr>)}</tbody></table></div>}
    </>}
  </section>;
}
