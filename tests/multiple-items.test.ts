import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - Multiple Items', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should handle multiple invoice items', () => {
    const multiItemInvoice = {
      invoice_number: 'MULTI-001',
      supplier: { name: 'Seller' },
      payee: { name: 'Buyer' },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
      },
      items: [
        {
          description: 'Product A',
          quantity: 2,
          unit: 'pcs',
          tax_rate: 22,
          amount_without_tax: 100,
          tax_amount: 22,
        },
        {
          description: 'Service B',
          quantity: 1,
          unit: 'hr',
          tax_rate: 22,
          amount_without_tax: 200,
          tax_amount: 44,
        },
      ],
      amount_without_tax: 300,
      tax_rate: 22,
      tax_amount: 66,
      total: 366,
    };

    const xml = convertJSONToESLOGXML(multiItemInvoice);


    // Check both items are present
    expect(xml).toContain('<D_7008>Product A</D_7008>');
    expect(xml).toContain('<D_7008>Service B</D_7008>');

    // Check line numbers
    expect(xml).toContain('<D_1082>1</D_1082>');
    expect(xml).toContain('<D_1082>2</D_1082>');

    // Check quantities
    expect(xml).toMatch(/<D_6060>2<\/D_6060>/);
    expect(xml).toMatch(/<D_6060>1<\/D_6060>/);
  });
});
