// src/utils/__tests__/formatDate.test.ts
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('returns formatted date for valid Date object', () => {
    const date = new Date('2024-01-01T10:00:00Z');
    expect(formatDate(date)).toBe('2024-01-01');
  });

  it('returns formatted date for valid date string', () => {
    expect(formatDate('2024-06-10')).toBe('2024-06-10');
  });

  it('returns empty string for invalid date string', () => {
    expect(formatDate('not-a-date')).toBe('');
  });

  it('returns empty string for null or undefined input', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate(undefined as any)).toBe('');
    expect(formatDate(null as any)).toBe('');
  });
});
