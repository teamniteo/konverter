import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - Received Date', () => {
  beforeEach(() => {
    // Mock date to 2025-10-08 for consistent test results
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should always include received date, using today if not provided', () => {
    const invoiceWithoutReceived = {
      invoice_number: 'TEST-001',
      supplier: { name: 'Test Supplier' },
      payee: { name: 'Test Payee' },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
        // No received_date provided
      },
      items: [],
      tax_rate: null,
      amount_without_tax: 100,
      tax_amount: 22,
      total: 122,
    };

    const xml = convertJSONToESLOGXML(invoiceWithoutReceived);


    // Check that received date (D_2005 = 50) is present
    expect(xml).toContain('<D_2005>50</D_2005>');
    // Should contain mocked date (2025-10-08) in the received date field
    expect(xml).toMatch(/<D_2005>50<\/D_2005>[\s\S]*?<D_2380>2025-10-08<\/D_2380>/);
  });

  it('should use provided received date when available', () => {
    const invoiceWithReceived = {
      invoice_number: 'TEST-002',
      supplier: { name: 'Test Supplier' },
      payee: { name: 'Test Payee' },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
        received_date: '2025-01-10', // Explicitly provided
      },
      items: [],
      tax_rate: null,
      amount_without_tax: 100,
      tax_amount: 22,
      total: 122,
    };

    const xml = convertJSONToESLOGXML(invoiceWithReceived);


    // Check that received date is present with the provided value
    expect(xml).toContain('<D_2005>50</D_2005>');
    expect(xml).toMatch(/<D_2005>50<\/D_2005>[\s\S]*?<D_2380>2025-01-10<\/D_2380>/);
  });
});
