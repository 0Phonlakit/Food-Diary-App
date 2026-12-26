// Sends the labelled photos to a running scan server and counts top-3 hits.
// Usage: SCAN_TOKEN=<secret> node scripts/bench-scan.ts <server url> <images folder>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const EXPECTED: Record<string, string> = {
  green_curry: 'green curry',
  khao_kha_moo: 'khao kha moo (pork leg rice)',
  mango_sticky_rice: 'mango sticky rice',
  moo_ping: 'moo ping (grilled pork skewers)',
  pad_kra_pao: 'pad kra pao with rice',
  pad_see_ew: 'pad see ew',
  pad_thai: 'pad thai',
  panang: 'panang curry',
  satay: 'satay',
  som_tam: 'som tam (papaya salad)',
  tom_kha_gai: 'tom kha',
  tom_yum_goong: 'tom yum',
};

const [url, folder] = process.argv.slice(2);
const token = process.env.SCAN_TOKEN;
if (!url || !folder || !token) throw new Error('Set SCAN_TOKEN and pass the server url and images folder.');

let hits = 0;
for (const [file, expected] of Object.entries(EXPECTED)) {
  const started = Date.now();
  const res = await fetch(new URL('/scan', url), {
    method: 'POST',
    signal: AbortSignal.timeout(130_000),
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ image: readFileSync(join(folder, `${file}.jpg`)).toString('base64') }),
  });
  const body = (await res.json()) as { names?: string[]; error?: string };
  const hit = body.names?.includes(expected) ?? false;
  if (hit) hits += 1;
  console.log(file, hit ? 'hit' : 'miss', body.names?.join(' | ') ?? body.error, `${((Date.now() - started) / 1000).toFixed(1)}s`);
}
console.log(`top-3: ${hits}/${Object.keys(EXPECTED).length}`);
