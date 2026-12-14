import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - Country Codes', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should extract country codes from VAT IDs', () => {
    const invoice = {
      invoice_number: 'VAT-001',
      supplier: {
        name: 'Austrian Company',
        tax_id: 'ATU12345678',
        address: 'Vienna, Austria',
      },
      payee: {
        name: 'French Company',
        tax_id: 'FR12345678901',
        address: 'Paris, France',
      },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
      },
      items: [],
      tax_rate: null,
      amount_without_tax: 0,
      tax_amount: 0,
      total: 0,
    };

    const xml = convertJSONToESLOGXML(invoice);


    // Check extracted country codes
    expect(xml).toContain('<D_3207>AT</D_3207>'); // Austria
    expect(xml).toContain('<D_3207>FR</D_3207>'); // France
  });
});
