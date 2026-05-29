import { describe, expect, it } from 'vitest';
import { isoToRuDate, ruDateToIso } from '../lib/format';

describe('русский формат дат', () => {
  it('конвертирует ISO в дд.мм.гггг', () => {
    expect(isoToRuDate('2026-05-29')).toBe('29.05.2026');
  });

  it('парсит дд.мм.гггг в ISO', () => {
    expect(ruDateToIso('29.05.2026')).toBe('2026-05-29');
  });

  it('отклоняет неверный формат', () => {
    expect(ruDateToIso('29/05/2026')).toBeNull();
  });
});
