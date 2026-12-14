import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INVOICE_EXTRACTION_INSTRUCTIONS, INVOICE_JSON_SCHEMA } from '../src/prompt';

describe('prompt/', () => {
  it('holds the same instructions as src/prompt.ts', () => {
    expect(readFileSync('prompt/instructions.md', 'utf8')).toBe(`${INVOICE_EXTRACTION_INSTRUCTIONS}\n`);
  });

  it('holds the same schema as src/prompt.ts', () => {
    expect(JSON.parse(readFileSync('prompt/invoice.schema.json', 'utf8'))).toEqual(INVOICE_JSON_SCHEMA);
  });
});
