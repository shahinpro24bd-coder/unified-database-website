import { describe, expect, it } from 'vitest';
import { chartDays, dailySeries, dhakaDayKey, hunterPeriodTotals } from '@/lib/admin-weekly-chart';

// 2026-12-18 16:00 Dhaka time.
const today = new Date('2026-12-18T10:00:00Z');

describe('Admin weekly chart series', () => {
  it('builds the last 7 Dhaka days ending today', () => {
    expect(chartDays(7, today)).toEqual([
      '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18',
    ]);
  });
  it('buckets late-night UTC events into the next Dhaka day', () => {
    // 19:30 UTC is 01:30 next day in Dhaka.
    expect(dhakaDayKey('2026-12-17T19:30:00Z')).toBe('2026-12-18');
  });
  it('counts leads and messages per day, with hunter filtering', () => {
    const leads = [
      { user_id: 'a', at: '2026-12-18T04:00:00Z' },
      { user_id: 'a', at: '2026-12-18T05:00:00Z' },
      { user_id: 'b', at: '2026-12-17T04:00:00Z' },
      { user_id: 'b', at: '2026-11-01T04:00:00Z' },
    ];
    const messages = [{ user_id: 'b', at: '2026-12-18T06:00:00Z' }];
    const all = dailySeries(leads, messages, 7, 'all', today);
    expect(all).toHaveLength(7);
    expect(all.at(-1)).toMatchObject({ day: '2026-12-18', leads: 2, messages: 1 });
    expect(all.at(-2)).toMatchObject({ day: '2026-12-17', leads: 1, messages: 0 });
    const onlyA = dailySeries(leads, messages, 7, 'a', today);
    expect(onlyA.at(-1)).toMatchObject({ leads: 2, messages: 0 });
    expect(onlyA.reduce((sum, d) => sum + d.leads, 0)).toBe(2);
  });
  it('ranks hunters by period leads, ignoring events outside the window', () => {
    const leads = [
      { user_id: 'a', at: '2026-12-18T04:00:00Z' },
      { user_id: 'b', at: '2026-12-18T04:00:00Z' },
      { user_id: 'b', at: '2026-12-17T04:00:00Z' },
      { user_id: 'c', at: '2026-11-01T04:00:00Z' },
    ];
    const messages = [{ user_id: 'a', at: '2026-12-18T06:00:00Z' }];
    expect(hunterPeriodTotals(leads, messages, 7, today)).toEqual([
      { user_id: 'b', leads: 2, messages: 0 },
      { user_id: 'a', leads: 1, messages: 1 },
    ]);
  });
});
