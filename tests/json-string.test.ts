import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - JSON String Input', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should parse JSON string input', () => {
    const jsonString = JSON.stringify({
      invoice_number: 'TEST-123',
      supplier: { name: 'Issuer Co' },
      payee: { name: 'Recipient Co' },
      dates: {
        invoice_date: '2025-01-01',
        due_date: '2025-01-15',
      },
      items: [],
      amount_without_tax: 100,
      tax_amount: 0,
      total: 100,
    });

    const xml = convertJSONToESLOGXML(jsonString);


    expect(xml).toContain('<D_1004>TEST-123</D_1004>');
    expect(xml).toContain('<D_3036>Issuer Co</D_3036>');
    expect(xml).toContain('<D_3036>Recipient Co</D_3036>');
  });
});
