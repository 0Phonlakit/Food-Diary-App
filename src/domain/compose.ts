// Builds an estimate for a name that has no record, using only the words the person typed.
// Proportions are estimates the person can adjust. Any unrecognised word means no result.
import { FOODS, foodById, fromComponents, normalize, type Component, type Food } from './foods.ts';

type Method = 'soup' | 'stirFry' | 'deepFry' | 'plain';
type Word = { text: string; id?: string; method?: Method };

const METHODS: Record<Method, string[]> = {
  soup: ['แกงจืด', 'ต้มจืด', 'ซุป'],
  stirFry: ['ผัด'],
  deepFry: ['ทอด', 'เจียว'],
  plain: ['ต้ม', 'นึ่ง', 'ลวก', 'ย่าง', 'ปิ้ง', 'สุก'],
};
const FILLERS = ['ใส่', 'กับ', 'และ'];
const SHORT_NAMES: Record<string, string> = { หมู: 'pork', ไก่: 'chicken', ปลา: 'fish', เนื้อ: 'beef' };
const STARCH = new Set(['rice', 'brown_rice', 'sticky_rice', 'rice_porridge']);
const PREFIX = 'typed:';

const WORDS: Word[] = [
  ...FOODS.filter((f) => !f.components).flatMap((f) => [f.name, ...f.aliases].map((text) => ({ text: normalize(text), id: f.id }))),
  ...Object.entries(SHORT_NAMES).map(([text, id]) => ({ text, id })),
  ...(Object.keys(METHODS) as Method[]).flatMap((method) => METHODS[method].map((text) => ({ text, method }))),
  ...FILLERS.map((text) => ({ text })),
].sort((a, b) => b.text.length - a.text.length);

function read(name: string): Word[] | null {
  let rest = normalize(name);
  const words: Word[] = [];
  while (rest) {
    const word = WORDS.find((w) => rest.startsWith(w.text));
    if (!word) return null;
    words.push(word);
    rest = rest.slice(word.text.length);
  }
  return words;
}

// Whole percentages that add up to the total.
function share(ids: string[], total: number): Component[] {
  const each = Math.floor(total / ids.length);
  return ids.map((id, i) => ({ id, percent: i === 0 ? total - each * (ids.length - 1) : each }));
}

function proportions(ids: string[], method: Method | undefined): Component[] {
  const starch = ids.find((id) => STARCH.has(id));
  const rest = ids.filter((id) => id !== starch);
  const extras: Component[] =
    method === 'soup'
      ? [{ id: 'broth', percent: rest.length > 1 ? 65 : 75 }]
      : method === 'stirFry'
        ? [{ id: 'oil', percent: 7 }, { id: 'sauce', percent: 3 }]
        : method === 'deepFry'
          ? [{ id: 'oil', percent: 10 }]
          : [];
  const left = 100 - extras.reduce((sum, c) => sum + c.percent, 0);
  if (!starch || !rest.length) return [...share(ids, left), ...extras];
  const starchPercent = Math.round(left * 0.65);
  return [{ id: starch, percent: starchPercent }, ...share(rest, left - starchPercent), ...extras];
}

export function composeFood(name: string): Food | null {
  const words = read(name);
  if (!words) return null;
  const ids = [...new Set(words.flatMap((w) => w.id ?? []))];
  if (!ids.length) return null;
  // A soup word wins over a cooking word that describes one ingredient.
  const methods = words.flatMap((w) => w.method ?? []);
  const method = methods.includes('soup') ? 'soup' : methods.find((m) => m !== 'plain');
  const typed = { id: `${PREFIX}${name.trim()}`, name: name.trim(), aliases: [] };
  if (ids.length === 1 && !method) return { ...foodById(ids[0])!, ...typed };
  const components = proportions(ids, method);
  return {
    ...typed,
    origin: 'recipe',
    components,
    per100: fromComponents(components),
    serving: method === 'soup' ? 300 : STARCH.has(components[0].id) ? 300 : 150,
    units: {},
  };
}

// Tells the person which ingredients an estimate was built from.
export function composedNote(food: Food): string {
  const parts = food.components?.map((c) => `${foodById(c.id)!.name} ${c.percent}%`);
  return parts
    ? `ประมาณจากที่พิมพ์: ${parts.join(', ')} ปรับสัดส่วนได้`
    : 'ใช้ค่าของส่วนผสมจากชื่อที่พิมพ์ กรุณาตรวจ';
}

export const resolveFood = (id: string): Food | undefined =>
  id.startsWith(PREFIX) ? (composeFood(id.slice(PREFIX.length)) ?? undefined) : foodById(id);
