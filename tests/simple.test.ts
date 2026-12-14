import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - Simple Invoice', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should convert a simple invoice to eSLOG XML format', () => {
    const sampleInvoice = {
      invoice_number: '2025-001',
      supplier: {
        name: 'Test Company Ltd',
        tax_id: 'SI12345678',
        address: 'Test Street 123, 1000 Ljubljana',
      },
      payee: {
        name: 'Client Company GmbH',
        tax_id: 'DE987654321',
        address: 'Client Road 456, 10115 Berlin',
      },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
      },
      items: [
        {
          description: 'Consulting Services',
          quantity: 10,
          unit: 'hr',
          tax_rate: 22,
          amount_without_tax: 1000,
          tax_amount: 220,
        },
      ],
      amount_without_tax: 1000,
      tax_rate: 22,
      tax_amount: 220,
      total: 1220,
      currency: 'eur',
    };

    const xml = convertJSONToESLOGXML(sampleInvoice);


    // Check that XML declaration is present
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');

    // Check that root Invoice element with proper namespace is present
    expect(xml).toContain('<Invoice xmlns="urn:eslog:2.00"');

    // Check invoice number
    expect(xml).toContain('<D_1004>2025-001</D_1004>');

    // Check dates
    expect(xml).toContain('<D_2380>2025-01-15</D_2380>');

    // Check issuer name
    expect(xml).toContain('<D_3036>Test Company Ltd</D_3036>');

    // Check recipient name
    expect(xml).toContain('<D_3036>Client Company GmbH</D_3036>');

    // Check VAT IDs
    expect(xml).toContain('<D_1154>SI12345678</D_1154>');
    expect(xml).toContain('<D_1154>DE987654321</D_1154>');

    // Check line item
    expect(xml).toContain('<D_7008>Consulting Services</D_7008>');
    expect(xml).toContain('<D_6060>10</D_6060>'); // quantity

    // Check totals
    expect(xml).toContain('<D_5004>1000.00</D_5004>'); // subtotal
    expect(xml).toContain('<D_5004>220.00</D_5004>'); // tax
    expect(xml).toContain('<D_5004>1220.00</D_5004>'); // total

    // Check tax rate
    expect(xml).toContain('<D_5278>22.0</D_5278>');

    // Check currency
    expect(xml).toContain('<D_6345>EUR</D_6345>');
  });
});
