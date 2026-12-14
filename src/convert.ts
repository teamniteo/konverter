import { readFileSync, writeFileSync } from 'node:fs';
import { convertJSONToESLOGXML } from './eslog-converter.ts';

const [input, output] = process.argv.slice(2);

if (!input) {
  console.error('Uporaba: node src/convert.ts racun.json racun.xml');
  process.exit(1);
}

const xml = convertJSONToESLOGXML(readFileSync(input, 'utf8'));

if (output) {
  writeFileSync(output, xml, 'utf8');
} else {
  process.stdout.write(xml);
}
