// Regenerates src/domain/official.ts from the two Thai government / university food databases.
// Personal, non-commercial use only. Run: node scripts/import-foods.ts
import { writeFileSync } from 'node:fs';

import type { Nutrients } from '../src/domain/nutrients.ts';

const INMU = 'https://inmu.mahidol.ac.th/thaifcd';
const ANAMAI = 'https://thaifcd.anamai.moph.go.th/nss/view.php?fID=';

// App food id -> record. "i" is Mahidol (INMU) Thai FCD, "a" is the Department of Health.
const RECORDS: Record<string, string> = {
  pad_thai: 'i1525', pad_see_ew: 'i1529', pad_kee_mao: 'i1524', rad_na: 'i1531', khao_soi: 'i1550',
  noodle_soup: 'i1594', yen_ta_fo: 'i1528', khanom_jeen: 'i1538', suki: 'a11092', fried_rice: 'i1554',
  pad_kra_pao: 'i1561', khao_man_gai: 'i1555', khao_kha_moo: 'i1549', khao_moo_daeng: 'i1567',
  khao_mok_gai: 'i1565', khao_tom: 'i1551', jok: 'i1569', green_curry: 'i1456', red_curry: 'i1464',
  panang: 'i1467', massaman: 'i1468', yellow_curry: 'i1451', sour_curry: 'i1471', tom_yum: 'i1491',
  tom_kha: 'i1489', clear_soup: 'a11252', som_tam: 'i1513', larb: 'a11184', gai_yang: 'i900',
  fried_chicken: 'i904', satay: 'i1519', sweet_sour: 'i1502', thai_omelette: 'i1270',
  fried_egg: 'a14011', steamed_fish: 'i1103', fried_fish: 'i1114', fish_cake: 'i1495', banana_coconut: 'i1599',

  rice: 'i139', brown_rice: 'i134', sticky_rice: 'i149', rice_noodle: 'i164', khanom_jeen_noodle: 'a01004',
  egg_noodle: 'i174', glass_noodle: 'i395', chicken_breast: 'i908', grilled_chicken_skinless: 'i900',
  chicken: 'i890', pork: 'i965', minced_pork: 'i971', pork_belly: 'i982', pork_belly_boiled: 'i974',red_pork: 'i1016', pork_leg: 'i1518',
  beef: 'i942', shrimp: 'i1049', fish: 'i1086', fish_ball: 'i1191', egg: 'i1271', blood_cake: 'a06052',
  tofu: 'i376', cabbage: 'i479', morning_glory: 'i508', eggplant: 'a04174', papaya: 'a04188',
  potato: 'i1928', mango: 'i765', banana: 'a05015', coconut_milk: 'i1348', oil: 'i1364', sugar: 'i1391',
  fish_sauce: 'i291', sauce: 'i261', peanut: 'i345', flour: 'i193',
  egg_white: 'i1267', egg_yolk: 'i1269', squid: 'i1146', ivy_gourd: 'i503', kale: 'i492', pumpkin: 'i562',
  carrot: 'i429', broccoli: 'i458', cabbage_head: 'i409', cucumber: 'i441', tomato: 'i571', bitter_gourd: 'i584',
  corn: 'i144', bean_sprout: 'i446', mushroom: 'i650', shiitake: 'i659', enoki: 'i628',
};

const INMU_ROWS: Record<keyof Nutrients, string[]> = {
  kcal: ['Total energy - by calculation', 'Energy, by calculation'],
  protein: ['Protein, total', 'True protein'],
  carb: ['Carbohydrate, total', 'Carbohydrate, available'],
  fat: ['Fat, total'],
  satFat: ['Fatty acids, total saturated'],
  sugar: ['Sugars, total'],
  fiber: ['Dietary fibre'],
  sodium: ['Sodium'],
  cholesterol: ['Cholesterol'],
};
const ANAMAI_IDS: Record<keyof Nutrients, string | null> = {
  kcal: 'energy', protein: 'protein', carb: 'carbohydrate', fat: 'fat', satFat: null,
  sugar: 'sugar', fiber: 'fibre', sodium: 'sodium', cholesterol: 'cholesterol',
};

// "tr" is a trace amount; a dash or a missing row means the value was not analysed.
function value(text: string | undefined): number | null {
  const t = text?.trim().replace(/,/g, '') ?? '';
  if (t.toLowerCase() === 'tr') return 0;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

const plain = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const get = async (url: string, cookie = '') => {
  const res = await fetch(url, { headers: cookie ? { cookie } : {}, signal: AbortSignal.timeout(40_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return { res, text: await res.text() };
};

async function inmuSession(): Promise<(id: string) => Promise<{ name: string; per100: Nutrients }>> {
  const { res } = await get(`${INMU}/foodsearch/food_name`);
  const cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  const token = /ThaiFcd2024Cookie=([^;]+)/.exec(cookie)?.[1] ?? '';
  return async (id) => {
    const query = new URLSearchParams({
      page_no: '1', status: 'A', selected_id: id, selected_dbcode: 'STD', value_per_servingsize: '1',
      ci_csrf_token: token,
    });
    const { text } = await get(`${INMU}/foodsearch/food_name_result?${query}`, cookie);
    const rows = new Map(
      [...text.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => {
        const cells = [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => plain(c[1]));
        return [cells[0], cells[2]] as const;
      }),
    );
    const per100 = Object.fromEntries(
      Object.entries(INMU_ROWS).map(([key, names]) => [key, names.map((n) => value(rows.get(n))).find((v) => v !== null) ?? null]),
    ) as Nutrients;
    const all = plain(text);
    const name = /Thai name:\s*(.*?)\s*English name:\s*(.*?)\s*Scientific name:/.exec(all);
    return { name: name ? `${name[1]} (${name[2]})` : '', per100 };
  };
}

async function anamai(id: string): Promise<{ name: string; per100: Nutrients }> {
  const { text } = await get(ANAMAI + id);
  const cells = new Map([...text.matchAll(/<td id="(\w+)">([^<]*)/g)].map((m) => [m[1], m[2]]));
  const per100 = Object.fromEntries(
    Object.entries(ANAMAI_IDS).map(([key, cell]) => [key, cell ? value(cells.get(cell)) : null]),
  ) as Nutrients;
  return { name: plain(/<h3>([\s\S]*?)<\/h3>/.exec(text)?.[1] ?? ''), per100 };
}

const inmu = await inmuSession();
const out: Record<string, unknown> = {};
const failed: string[] = [];
for (const [food, record] of Object.entries(RECORDS)) {
  const source = record[0] === 'i' ? 'inmu' : 'anamai';
  const code = record.slice(1);
  const { name, per100 } = await (source === 'inmu' ? inmu(code) : anamai(code));
  // Some records are unfinished and list zero energy.
  if (!name || !per100.kcal) failed.push(`${food} (${record})`);
  else out[food] = { source, code, name, per100 };
  await new Promise((resolve) => setTimeout(resolve, 500));
}

writeFileSync(
  new URL('../src/domain/official.ts', import.meta.url),
  `// Generated by scripts/import-foods.ts on ${new Date().toISOString().slice(0, 10)}. Do not edit.
// Values per 100 g (per 100 ml for sauces). Personal, non-commercial use only; see README.
import type { Nutrients } from './nutrients.ts';

export type Official = { source: 'inmu' | 'anamai'; code: string; name: string; per100: Nutrients };

export const OFFICIAL: Record<string, Official> = ${JSON.stringify(out, null, 1)};
`,
);
console.log(`imported ${Object.keys(out).length}, failed: ${failed.join(', ') || 'none'}`);
