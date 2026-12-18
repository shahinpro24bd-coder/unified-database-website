// Daily leads/messages series for the admin weekly chart, bucketed by
// Asia/Dhaka calendar days so it matches the daily report boundaries.
export type ChartEvent = { user_id: string; at: string };
export type ChartDay = { day: string; label: string; leads: number; messages: number };

const dhakaDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });

export function dhakaDayKey(at: string | Date): string {
  return dhakaDay.format(typeof at === 'string' ? new Date(at) : at);
}

function dayLabel(day: string): string {
  return new Date(`${day}T12:00:00+06:00`).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', weekday: 'short', day: 'numeric', month: 'short' });
}

export function chartDays(days: number, today = new Date()): string[] {
  const end = new Date(`${dhakaDayKey(today)}T12:00:00+06:00`);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(end);
    d.setUTCDate(d.getUTCDate() - (days - 1 - i));
    return dhakaDayKey(d);
  });
}

export function dailySeries(leads: ChartEvent[], messages: ChartEvent[], days: number, hunterId = 'all', today = new Date()): ChartDay[] {
  const buckets = new Map(chartDays(days, today).map(day => [day, { day, label: dayLabel(day), leads: 0, messages: 0 }]));
  const add = (events: ChartEvent[], key: 'leads' | 'messages') => {
    for (const event of events) {
      if (hunterId !== 'all' && event.user_id !== hunterId) continue;
      const bucket = buckets.get(dhakaDayKey(event.at));
      if (bucket) bucket[key] += 1;
    }
  };
  add(leads, 'leads');
  add(messages, 'messages');
  return [...buckets.values()];
}

export function hunterPeriodTotals(leads: ChartEvent[], messages: ChartEvent[], days: number, today = new Date()) {
  const window = new Set(chartDays(days, today));
  const totals = new Map<string, { user_id: string; leads: number; messages: number }>();
  const add = (events: ChartEvent[], key: 'leads' | 'messages') => {
    for (const event of events) {
      if (!window.has(dhakaDayKey(event.at))) continue;
      const row = totals.get(event.user_id) ?? { user_id: event.user_id, leads: 0, messages: 0 };
      row[key] += 1;
      totals.set(event.user_id, row);
    }
  };
  add(leads, 'leads');
  add(messages, 'messages');
  return [...totals.values()].sort((a, b) => b.leads - a.leads || b.messages - a.messages);
}
