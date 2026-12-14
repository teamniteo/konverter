import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - Invoice Period', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should handle invoice period dates', () => {
    const periodInvoice = {
      invoice_number: 'PERIOD-001',
      supplier: { name: 'Test' },
      payee: { name: 'Client' },
      dates: {
        invoice_date: '2025-01-31',
        service_date_start: '2025-01-01',
        service_date_end: '2025-01-31',
        due_date: '2025-02-15',
      },
      items: [],
      tax_rate: null,
      amount_without_tax: 1000,
      tax_amount: 0,
      total: 1000,
    };

    const xml = convertJSONToESLOGXML(periodInvoice);


    // Check invoice period dates
    expect(xml).toContain('<D_2005>167</D_2005>'); // invoice period start code
    expect(xml).toContain('<D_2380>2025-01-01</D_2380>');
    expect(xml).toContain('<D_2005>168</D_2005>'); // invoice period end code
    expect(xml).toContain('<D_2380>2025-01-31</D_2380>');
  });
});
