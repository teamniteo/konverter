import { beforeEach, describe, expect, it, vi } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('convertJSONToESLOGXML - XML Escaping', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2025-10-08T12:00:00Z'));
  });

  it('should escape special XML characters', () => {
    const specialCharsInvoice = {
      invoice_number: 'TEST&123',
      supplier: {
        name: 'Company & Partners <Ltd>',
        address: 'Street\'s "Best" & Co.',
      },
      payee: { name: 'Client' },
      dates: {
        invoice_date: '2025-01-15',
        due_date: '2025-01-30',
      },
      items: [
        {
          description: 'Service with < > & " \' / chars',
          quantity: 1,
          unit: 'pcs',
          tax_rate: 0,
          amount_without_tax: 100,
          tax_amount: 0,
        },
      ],
      amount_without_tax: 100,
      tax_rate: 0,
      tax_amount: 0,
      total: 100,
    };

    const xml = convertJSONToESLOGXML(specialCharsInvoice);


    // Check proper escaping
    expect(xml).toContain('TEST&amp;123');
    expect(xml).toContain('Company &amp; Partners &lt;Ltd&gt;');
    expect(xml).toContain('Street&apos;s &quot;Best&quot; &amp; Co.');
    expect(xml).toContain('Service with &lt; &gt; &amp; &quot; &apos; &#47; chars');
  });
});
