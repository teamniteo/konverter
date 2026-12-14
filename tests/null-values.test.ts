import { describe, expect, it } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

const base = {
  invoice_number: '2026-1',
  supplier: null,
  payee: null,
  dates: { invoice_date: '2026-01-15', due_date: null },
  items: null,
  amount_without_tax: 100,
  tax_rate: 22,
  tax_amount: 22,
  total: 122,
};

describe('convertJSONToESLOGXML - missing data', () => {
  it('refuses an invoice without an invoice number', () => {
    expect(() => convertJSONToESLOGXML({ ...base, invoice_number: null })).toThrow('Missing invoice_number');
  });

  it('refuses an invoice without an invoice date', () => {
    expect(() => convertJSONToESLOGXML({ ...base, dates: { invoice_date: null, due_date: null } })).toThrow(
      'Missing dates.invoice_date',
    );
  });

  it('refuses an invoice without any amount', () => {
    expect(() => convertJSONToESLOGXML({ ...base, amount_without_tax: null, total: null })).toThrow(
      'Missing total and amount_without_tax',
    );
  });

  it('refuses a date it cannot read instead of using today', () => {
    expect(() =>
      convertJSONToESLOGXML({ ...base, dates: { invoice_date: '30. junij 2025', due_date: null } }),
    ).toThrow('Unreadable date');
  });

  it('converts when only optional parts are missing', () => {
    expect(convertJSONToESLOGXML(base)).toContain('<D_1004>2026-1</D_1004>');
  });
});
