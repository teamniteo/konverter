import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { convertJSONToESLOGXML } from '../src/eslog-converter';

describe('eSLOG 2.0 XSD', () => {
  it('accepts the XML made from primer/racun.json', () => {
    const xml = convertJSONToESLOGXML(readFileSync('primer/racun.json', 'utf8'));
    const path = join(mkdtempSync(join(tmpdir(), 'konverter-')), 'racun.xml');
    writeFileSync(path, xml);

    expect(() =>
      execFileSync('xmllint', ['--noout', '--schema', 'eslog/eSLOG20_INVOIC_v200.xsd', path], { stdio: 'pipe' }),
    ).not.toThrow();
  });
});
