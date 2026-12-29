import process from 'node:process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculateCurrentMonday, calculateCurrentSunday, calculateDate, formatDate, parseDate } from './date.js';

const zone = process.env.TZ;
afterEach(() => { process.env.TZ = zone ?? ''; if (zone === undefined) delete process.env.TZ; });

describe.each(['Europe/Warsaw', 'America/New_York', 'Pacific/Kiritimati', 'UTC'])('dates in %s', (timeZone) => {
  it('stay the same calendar days', () => {
    process.env.TZ = timeZone;
    expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(timeZone);
    expect(calculateCurrentMonday('2026-12-28')).toBe('2026-12-28');
    expect(calculateCurrentMonday('2027-01-03')).toBe('2026-12-28');
    expect(calculateCurrentSunday('2026-12-28')).toBe('2027-01-03');
    // Weeks with a change of the clock in Poland.
    expect(calculateDate('2026-03-23', 7)).toBe('2026-03-30');
    expect(calculateDate('2026-10-26', -7)).toBe('2026-10-19');
    expect(formatDate(parseDate('2026-12-28'))).toBe('28.12.2026');
  });
});

it('uses the local day as today', () => {
  process.env.TZ = 'Europe/Warsaw';
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-27T23:30:00Z') });
  expect(calculateCurrentMonday()).toBe('2026-12-28');
});

it.each([undefined, '', 'abc', '2026-02-30', '2026-13-01', '2026-1-1', '2026-12-28T00:00'])('does not accept %s as a date', (text) => {
  expect(parseDate(text)).toBeNull();
});
