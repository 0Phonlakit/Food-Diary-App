import { FOODS, normalize, type Food } from './foods.ts';

export type ParsedItem = { raw: string; name: string; food: Food | null; grams: number | null; exact: boolean };

const UNIT_GRAMS: Record<string, number> = {
  กิโลกรัม: 1000,
  'กก.': 1000,
  กก: 1000,
  kg: 1000,
  กรัม: 1,
  g: 1,
  มิลลิลิตร: 1,
  'มล.': 1,
  มล: 1,
  ml: 1,
  ช้อนโต๊ะ: 15,
  ช้อนชา: 5,
  ถ้วย: 240,
  แก้ว: 200,
  ทัพพี: 60,
};

// Longer unit names come first so "กิโลกรัม" is not read as "กรัม".
const COUNT_UNITS = ['จาน', 'ชาม', 'ฟอง', 'ชิ้น', 'ไม้', 'ลูก', 'ตัว'];
const UNITS = [...Object.keys(UNIT_GRAMS), ...COUNT_UNITS].sort((a, b) => b.length - a.length);
const AMOUNT = new RegExp(
  `^(.*?)\\s*(?:รวม)?\\s*(\\d+(?:\\.\\d+)?)\\s*(${UNITS.map((u) => u.replace('.', '\\.')).join('|')})$`,
  'i',
);

function match(name: string): Food | null {
  const q = normalize(name);
  let best: Food | null = null;
  let length = 0;
  for (const food of FOODS) {
    for (const alias of [food.name, ...food.aliases]) {
      const a = normalize(alias);
      if (a.length > length && q.startsWith(a)) {
        best = food;
        length = a.length;
      }
    }
  }
  return best;
}

export function parseMeal(text: string): ParsedItem[] {
  return text
    .split(/[,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((raw) => {
      const found = AMOUNT.exec(raw);
      if (!found) {
        const food = match(raw);
        return { raw, name: raw, food, grams: food?.serving ?? null, exact: isExact(raw, food) };
      }
      const [, name, amount, unit] = found;
      const food = match(name);
      const unitGrams = food?.units[unit] ?? UNIT_GRAMS[unit.toLowerCase()] ?? food?.serving;
      const grams = unitGrams === undefined ? null : Number(amount) * unitGrams;
      return { raw, name, food, grams, exact: isExact(name, food) };
    });
}

function isExact(name: string, food: Food | null): boolean {
  return !!food && [food.name, ...food.aliases].some((a) => normalize(a) === normalize(name));
}
