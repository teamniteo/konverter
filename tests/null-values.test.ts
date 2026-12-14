import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - Null Values', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should handle null and undefined values gracefully', () => {
    const minimalInvoice = {
      invoice_number: null,
      supplier: null,
      payee: null,
      dates: null,
      items: null,
      amount_without_tax: null,
      tax_rate: null,
      tax_amount: null,
      total: null,
    };

    const xml = convertJSONToESLOGXML(minimalInvoice);


    // Should still generate valid XML structure
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<Invoice xmlns="urn:eslog:2.00"');
    expect(xml).toContain('</Invoice>');

    // Should use defaults for critical values
    expect(xml).toContain('<D_6345>EUR</D_6345>'); // default currency
    expect(xml).toMatch(/<D_1004>INV-\d+<\/D_1004>/); // generated invoice number
  });
});
