import { describe, expect, it } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

const invoice = (overrides: Record<string, unknown>) => ({
  invoice_number: '2026-7',
  supplier: { name: 'Seller d.o.o.', country: 'SI' },
  payee: { name: 'Buyer d.o.o.', country: 'SI' },
  dates: { invoice_date: '2026-03-01', due_date: '2026-03-15' },
  items: [],
  amount_without_tax: 100,
  tax_rate: 22,
  tax_amount: 22,
  total: 122,
  currency: 'eur',
  ...overrides,
});

const vatSummaries = (xml: string) =>
  [...xml.matchAll(/<G_SG52>[\s\S]*?<D_5278>([\d.]+)<\/D_5278>[\s\S]*?<D_5305>(\w+)<\/D_5305>[\s\S]*?<D_5025>125<\/D_5025>\s*<D_5004>([\d.]+)<\/D_5004>[\s\S]*?<D_5025>124<\/D_5025>\s*<D_5004>([\d.]+)<\/D_5004>/g)].map(
    ([, rate, category, base, tax]) => ({ rate, category, base, tax }),
  );

describe('convertJSONToESLOGXML - edge cases', () => {
  it('writes one VAT summary per rate when the invoice mixes rates', () => {
    const xml = convertJSONToESLOGXML(
      invoice({
        tax_rate: null,
        amount_without_tax: 200,
        tax_amount: 31.5,
        total: 231.5,
        items: [
          { description: 'A', quantity: 1, tax_rate: 22, amount_without_tax: 100, tax_amount: 22 },
          { description: 'B', quantity: 1, tax_rate: 9.5, amount_without_tax: 100, tax_amount: 9.5 },
        ],
      }),
    );
    expect(vatSummaries(xml)).toEqual([
      { rate: '22.0', category: 'S', base: '100.00', tax: '22.00' },
      { rate: '9.5', category: 'AA', base: '100.00', tax: '9.50' },
    ]);
  });

  it('takes the net amount from the total when only the total is shown', () => {
    const xml = convertJSONToESLOGXML(
      invoice({ amount_without_tax: null, tax_rate: null, tax_amount: null, total: 49, currency: 'usd' }),
    );
    expect(xml).toMatch(/<D_5025>79<\/D_5025>\s*<D_5004>49\.00<\/D_5004>/);
    expect(xml).toMatch(/<D_5025>9<\/D_5025>\s*<D_5004>49\.00<\/D_5004>/);
  });

  it('keeps a 0% line at 0% on an invoice with a higher rate', () => {
    const xml = convertJSONToESLOGXML(
      invoice({
        items: [{ description: 'Exempt fee', quantity: 1, tax_rate: 0, amount_without_tax: 10, tax_amount: 0 }],
      }),
    );
    expect(xml).toMatch(/<G_SG34>(?:(?!<\/G_SG34>)[\s\S])*<D_5278>0\.0<\/D_5278>(?:(?!<\/G_SG34>)[\s\S])*<D_5305>E<\/D_5305>/);
  });

  it('keeps a quantity of 0', () => {
    const xml = convertJSONToESLOGXML(
      invoice({ items: [{ description: 'Return', quantity: 0, tax_rate: 22, amount_without_tax: 0, tax_amount: 0 }] }),
    );
    expect(xml).toContain('<D_6060>0</D_6060>');
  });

  it('uses the same category for a reduced rate on the lines as in the summary', () => {
    const xml = convertJSONToESLOGXML(
      invoice({
        tax_rate: 9.5,
        tax_amount: 9.5,
        total: 109.5,
        items: [{ description: 'Book', quantity: 1, tax_rate: 9.5, amount_without_tax: 100, tax_amount: 9.5 }],
      }),
    );
    expect(xml).toMatch(/<G_SG34>(?:(?!<\/G_SG34>)[\s\S])*<D_5305>AA<\/D_5305>/);
    expect(vatSummaries(xml)[0].category).toBe('AA');
  });

  it('keeps any three-letter currency code', () => {
    expect(convertJSONToESLOGXML(invoice({ currency: 'bam' }))).toContain('<D_6345>BAM</D_6345>');
  });

  it('refuses a currency it cannot recognise', () => {
    expect(() => convertJSONToESLOGXML(invoice({ currency: 'dinars' }))).toThrow('Unknown currency');
  });

  it('writes UK as GB', () => {
    expect(convertJSONToESLOGXML(invoice({ supplier: { name: 'Ltd', country: 'UK' } }))).toContain(
      '<D_3207>GB</D_3207>',
    );
  });
});
