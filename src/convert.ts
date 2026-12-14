import { readFileSync } from 'node:fs';
import { convertJSONToESLOGXML } from './eslog-converter.ts';

const [path] = process.argv.slice(2);

if (!path) {
  console.error('Uporaba: node src/convert.ts racun.json > racun.xml');
  process.exit(1);
}

process.stdout.write(convertJSONToESLOGXML(readFileSync(path, 'utf8')));
