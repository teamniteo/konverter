import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

const validate = (xml: string) => {
  const path = join(mkdtempSync(join(tmpdir(), 'konverter-')), 'racun.xml');
  writeFileSync(path, xml);
  execFileSync('xmllint', ['--noout', '--schema', 'eslog/eSLOG20_INVOIC_v200.xsd', path], { stdio: 'pipe' });
};

describe('eSLOG 2.0 XSD', () => {
  it('accepts the XML made from primer/racun.json', () => {
    expect(() => validate(convertJSONToESLOGXML(readFileSync('primer/racun.json', 'utf8')))).not.toThrow();
  });

  it('accepts an invoice with two VAT rates', () => {
    const invoice = JSON.parse(readFileSync('primer/racun.json', 'utf8'));
    invoice.tax_rate = null;
    invoice.amount_without_tax = 600;
    invoice.tax_amount = 119.5;
    invoice.total = 719.5;
    invoice.items.push({
      description: 'Knjiga',
      quantity: 1,
      unit: 'kos',
      tax_rate: 9.5,
      amount_without_tax: 100,
      tax_amount: 9.5,
    });
    expect(() => validate(convertJSONToESLOGXML(invoice))).not.toThrow();
  });
});
