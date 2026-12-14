import { writeFileSync } from 'node:fs';
import { INVOICE_EXTRACTION_INSTRUCTIONS, INVOICE_JSON_SCHEMA } from '../src/prompt.ts';

writeFileSync('prompt/instructions.md', `${INVOICE_EXTRACTION_INSTRUCTIONS}\n`);
writeFileSync('prompt/invoice.schema.json', `${JSON.stringify(INVOICE_JSON_SCHEMA, null, 2)}\n`);
