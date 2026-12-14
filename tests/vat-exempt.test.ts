import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - VAT Exemption', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should handle VAT exemption (0% tax rate)', () => {
    const vatExemptInvoice = {
      invoice_number: 'EXEMPT-001',
      supplier: { name: 'Test Co' },
      payee: { name: 'Client Co' },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
      },
      items: [
        {
          description: 'Export Services',
          quantity: 1,
          unit: 'pcs',
          tax_rate: 0,
          amount_without_tax: 5000,
          tax_amount: 0,
        },
      ],
      amount_without_tax: 5000,
      tax_rate: 0,
      tax_amount: 0,
      total: 5000,
    };

    const xml = convertJSONToESLOGXML(vatExemptInvoice);


    // Check tax category is E for exempt
    expect(xml).toContain('<D_5305>E</D_5305>');

    // Check tax rate is 0
    expect(xml).toContain('<D_5278>0.0</D_5278>');

    // Check tax amount is 0
    expect(xml).toContain('<D_5004>0.00</D_5004>');
  });
});
