// Fails when the Icelandic files (every src/translations/*.json except en.json) and en.json have different keys.
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/translations/', import.meta.url);
const keysOf = (file) => Object.keys(JSON.parse(readFileSync(new URL(file, dir), 'utf8')));

const is = new Set(readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'en.json').flatMap(keysOf));
const en = new Set(keysOf('en.json'));

const missingEn = [...is].filter((k) => !en.has(k));
const missingIs = [...en].filter((k) => !is.has(k));

if (missingEn.length) console.error(`Missing from English: ${missingEn.join(', ')}`);
if (missingIs.length) console.error(`Missing from Icelandic: ${missingIs.join(', ')}`);
if (missingEn.length || missingIs.length) process.exit(1);
console.log(`check-i18n: ${en.size} keys in both languages`);
