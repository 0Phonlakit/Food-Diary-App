// Values come from the official records in official.ts; recipes and a few estimates fill the rest.
// Serving sizes and unit weights are estimates.
import { NUTRIENT_KEYS, type Nutrients } from './nutrients.ts';
import { OFFICIAL, type Official } from './official.ts';

export type Component = { id: string; percent: number };
export type Origin = 'official' | 'recipe' | 'estimate' | 'barcode';
export type Food = {
  origin: Origin;
  ref?: Pick<Official, 'source' | 'code' | 'name'>;
  id: string;
  name: string;
  aliases: string[];
  english?: string;
  per100: Nutrients;
  serving: number;
  units: Record<string, number>;
  components?: Component[];
};

type Values = [number, number, number, number, number, number, number, number, number];
type Ingredient = [id: string, names: string, serving: number, units?: Record<string, number>, estimate?: Values];

// Zeros the databases leave blank but composition guarantees.
const PLANT = new Set(
  'rice brown_rice sticky_rice rice_noodle khanom_jeen_noodle glass_noodle tofu cabbage morning_glory eggplant papaya potato mango banana coconut_milk oil sugar peanut flour ivy_gourd kale pumpkin carrot broccoli cabbage_head cucumber tomato bitter_gourd corn bean_sprout mushroom shiitake enoki'.split(' '),
);
const NO_FIBER = new Set(
  'chicken_breast grilled_chicken_skinless chicken pork minced_pork pork_belly pork_belly_boiled red_pork pork_leg beef shrimp fish fish_ball egg egg_white egg_yolk squid blood_cake oil'.split(' '),
);

// Only rows without an official record carry estimated values, per 100 g:
// kcal, protein, carb, fat, saturated fat, sugar, fiber (g), sodium, cholesterol (mg).
const INGREDIENTS: Ingredient[] = [
  ['rice', 'ข้าวสวย|ข้าว|ข้าวขาว', 180, { ทัพพี: 60, จาน: 180 }],
  ['brown_rice', 'ข้าวกล้อง', 180, { ทัพพี: 60 }],
  ['sticky_rice', 'ข้าวเหนียว', 100, { ทัพพี: 60 }],
  ['rice_porridge', 'ข้าวต้ม', 300, {}, [46, 1, 10, 0.1, 0, 0, 0.1, 5, 0]],
  ['rice_noodle', 'เส้นก๋วยเตี๋ยว|เส้นใหญ่|เส้นเล็ก', 150],
  ['khanom_jeen_noodle', 'เส้นขนมจีน', 200],
  ['egg_noodle', 'บะหมี่สด', 150],
  ['glass_noodle', 'วุ้นเส้น', 100],
  ['chicken_breast', 'อกไก่ต้ม (มีหนัง)|อกไก่ต้ม|อกไก่', 100],
  ['grilled_chicken_skinless', 'ไก่ย่างไม่มีหนัง|ไก่ย่างไม่มีหนังไก่|ไก่ย่างลอกหนัง', 100],
  ['chicken', 'เนื้อไก่', 100],
  ['pork', 'เนื้อหมู', 100],
  ['minced_pork', 'หมูสับ', 50],
  ['pork_belly', 'หมูกรอบ|หมูสามชั้นทอดกรอบ', 80],
  ['pork_belly_boiled', 'หมูสามชั้นต้ม|หมูสามชั้น', 80],
  ['red_pork', 'หมูแดง', 80],
  ['pork_leg', 'ขาหมู', 100],
  ['beef', 'เนื้อวัว', 100],
  ['shrimp', 'กุ้ง', 60, { ตัว: 15 }],
  ['fish', 'เนื้อปลา|ปลานึ่งเนื้อ', 100],
  ['fish_ball', 'ลูกชิ้น', 60, { ลูก: 10 }],
  ['egg', 'ไข่ต้ม|ไข่ไก่|ไข่', 50, { ฟอง: 50 }],
  ['blood_cake', 'เลือดหมู', 50],
  ['egg_white', 'ไข่ขาว', 33, { ฟอง: 33 }],
  ['egg_yolk', 'ไข่แดง', 17, { ฟอง: 17 }],
  ['squid', 'ปลาหมึก', 80],
  ['seaweed', 'สาหร่าย|สาหร่ายทะเล', 30, {}, [25, 3, 4, 0.2, 0.1, 0, 2, 150, 0]],
  ['ivy_gourd', 'ตำลึง|ผักตำลึง', 80],
  ['kale', 'คะน้า|ผักคะน้า', 80],
  ['pumpkin', 'ฟักทอง', 100],
  ['carrot', 'แครอท', 50],
  ['broccoli', 'บรอกโคลี|บร็อคโคลี่', 80],
  ['cabbage_head', 'กะหล่ำปลี', 80],
  ['cucumber', 'แตงกวา', 80],
  ['tomato', 'มะเขือเทศ', 60],
  ['bitter_gourd', 'มะระ', 80],
  ['corn', 'ข้าวโพด', 100],
  ['bean_sprout', 'ถั่วงอก', 60],
  ['mushroom', 'เห็ดฟาง|เห็ด', 80],
  ['shiitake', 'เห็ดหอม', 50],
  ['enoki', 'เห็ดเข็มทอง', 60],
  ['tofu', 'เต้าหู้ขาว|เต้าหู้', 80],
  ['cabbage', 'ผักกาดขาว', 100],
  ['vegetables', 'ผักรวม|ผัก', 80, {}, [30, 2, 6, 0.2, 0, 2.5, 2.5, 30, 0]],
  ['morning_glory', 'ผักบุ้ง', 100],
  ['eggplant', 'มะเขือ', 80],
  ['papaya', 'มะละกอดิบ', 100],
  ['potato', 'มันฝรั่งดิบ', 80],
  ['mango', 'มะม่วงสุก|มะม่วง', 150],
  ['banana', 'กล้วย', 100, { ลูก: 60 }],
  ['coconut_milk', 'กะทิ', 50],
  ['oil', 'น้ำมันพืช|น้ำมัน', 10],
  ['sugar', 'น้ำตาล', 8],
  ['fish_sauce', 'น้ำปลา', 10],
  ['sauce', 'ซอสปรุงรส', 20],
  ['peanut', 'ถั่วลิสง', 15],
  ['flour', 'แป้งทอด', 30],
  ['broth', 'น้ำซุปต้มจืด|น้ำซุป|น้ำซุปต้มจืดผักกาด', 100, {}, [12, 1, 0.8, 0.5, 0.1, 0.3, 0, 300, 3]],
];

type Dish = [id: string, names: string, english: string, serving: number, recipe: string];

// Recipe: "ingredient:percent" of the cooked weight.
const DISHES: Dish[] = [
  ['soup_cabbage_tofu_pork', 'ต้มจืดผักกาดขาวเต้าหู้หมูสับเลือดหมู|ต้มจืดผักกาดขาวใส่เต้าหู้ขาว หมูสับ และเลือดหมู|ต้มจืด', '', 250, 'cabbage:20 tofu:15 minced_pork:25 blood_cake:10 broth:27 fish_sauce:3'],
  ['pad_thai', 'ผัดไทย', 'pad thai', 300, 'rice_noodle:50 shrimp:10 egg:12 tofu:8 vegetables:10 peanut:3 sugar:3 oil:3 fish_sauce:1'],
  ['pad_see_ew', 'ผัดซีอิ๊ว', 'pad see ew', 300, 'rice_noodle:58 pork:14 egg:10 vegetables:12 oil:4 sauce:2'],
  ['pad_kee_mao', 'ผัดขี้เมา', 'pad kee mao', 300, 'rice_noodle:56 pork:18 vegetables:19 oil:4 sauce:3'],
  ['rad_na', 'ราดหน้า', 'rad na', 400, 'rice_noodle:35 pork:12 vegetables:15 broth:33 flour:2 oil:2 sauce:1'],
  ['khao_soi', 'ข้าวซอย', 'khao soi', 400, 'egg_noodle:30 chicken:18 coconut_milk:18 broth:32 oil:1 fish_sauce:1'],
  ['boat_noodles', 'ก๋วยเตี๋ยวเรือ', 'boat noodles', 350, 'rice_noodle:28 pork:12 fish_ball:6 morning_glory:8 broth:43 sauce:3'],
  ['noodle_soup', 'ก๋วยเตี๋ยวน้ำ|ก๋วยเตี๋ยว', 'kuay teow noodle soup', 450, 'rice_noodle:30 pork:10 fish_ball:8 vegetables:7 broth:45'],
  ['yen_ta_fo', 'เย็นตาโฟ', 'yen ta fo', 450, 'rice_noodle:28 fish_ball:14 tofu:5 morning_glory:10 broth:39 sauce:4'],
  ['khanom_jeen', 'ขนมจีนน้ำยา|ขนมจีน', 'khanom jeen', 400, 'khanom_jeen_noodle:50 fish:12 coconut_milk:12 broth:18 vegetables:8'],
  ['suki', 'สุกี้', 'suki', 400, 'glass_noodle:20 pork:12 egg:8 vegetables:25 broth:30 sauce:5'],
  ['fried_rice', 'ข้าวผัด', 'fried rice', 300, 'rice:70 pork:12 egg:10 vegetables:3 oil:4 sauce:1'],
  ['pad_kra_pao', 'ข้าวผัดกะเพรา|ผัดกะเพรา|กะเพรา', 'pad kra pao with rice', 320, 'rice:60 minced_pork:28 vegetables:6 oil:4 sauce:2'],
  ['khao_man_gai', 'ข้าวมันไก่', 'khao man gai (chicken rice)', 350, 'rice:62 chicken:26 vegetables:4 oil:3 sauce:5'],
  ['khao_kha_moo', 'ข้าวขาหมู', 'khao kha moo (pork leg rice)', 350, 'rice:55 pork_leg:30 egg:7 vegetables:5 sauce:3'],
  ['khao_moo_daeng', 'ข้าวหมูแดง', 'khao moo daeng (red pork rice)', 350, 'rice:62 red_pork:20 egg:7 vegetables:4 sauce:7'],
  ['khao_moo_krob', 'ข้าวหมูกรอบ', 'khao moo krob (crispy pork rice)', 320, 'rice:65 pork_belly:24 vegetables:5 sauce:6'],
  ['khao_mok_gai', 'ข้าวหมกไก่', 'khao mok gai', 350, 'rice:62 chicken:30 oil:4 vegetables:2 sauce:2'],
  ['khao_tom', 'ข้าวต้มหมู', 'khao tom', 400, 'rice_porridge:75 minced_pork:14 broth:11'],
  ['jok', 'โจ๊ก', 'jok', 400, 'rice_porridge:74 minced_pork:14 egg:12'],
  ['green_curry', 'แกงเขียวหวาน', 'green curry', 250, 'chicken:30 coconut_milk:25 eggplant:15 broth:27 sugar:1 fish_sauce:2'],
  ['red_curry', 'แกงเผ็ด|แกงแดง', 'red curry', 250, 'chicken:30 coconut_milk:26 eggplant:14 broth:27 sugar:1 fish_sauce:2'],
  ['panang', 'พะแนง', 'panang curry', 200, 'pork:45 coconut_milk:45 sugar:4 fish_sauce:3 vegetables:3'],
  ['massaman', 'แกงมัสมั่น|มัสมั่น', 'massaman curry', 250, 'chicken:30 coconut_milk:28 potato:20 peanut:5 sugar:4 broth:11 fish_sauce:2'],
  ['yellow_curry', 'แกงกะหรี่', 'yellow curry', 250, 'chicken:30 coconut_milk:22 potato:20 broth:25 sugar:2 fish_sauce:1'],
  ['sour_curry', 'แกงส้ม', 'sour curry (gaeng som)', 300, 'shrimp:20 vegetables:25 broth:50 sugar:3 fish_sauce:2'],
  ['jungle_curry', 'แกงป่า', 'jungle curry', 300, 'chicken:25 vegetables:30 broth:41 oil:2 fish_sauce:2'],
  ['tom_yum', 'ต้มยำกุ้ง|ต้มยำ', 'tom yum', 300, 'shrimp:22 vegetables:12 broth:62 sugar:1 fish_sauce:3'],
  ['tom_kha', 'ต้มข่าไก่|ต้มข่า', 'tom kha', 300, 'chicken:22 coconut_milk:25 vegetables:10 broth:40 sugar:1 fish_sauce:2'],
  ['clear_soup', 'แกงจืด', 'clear soup (gaeng jued)', 300, 'cabbage:22 tofu:15 minced_pork:15 broth:45 fish_sauce:3'],
  ['som_tam', 'ส้มตำ', 'som tam (papaya salad)', 200, 'papaya:72 vegetables:14 peanut:4 sugar:5 fish_sauce:5'],
  ['larb', 'ลาบ', 'larb', 150, 'minced_pork:80 vegetables:16 fish_sauce:4'],
  ['nam_tok', 'น้ำตก', 'nam tok', 150, 'pork:82 vegetables:14 fish_sauce:4'],
  ['yum_woon_sen', 'ยำวุ้นเส้น', 'yum woon sen', 200, 'glass_noodle:50 minced_pork:14 shrimp:12 vegetables:17 sugar:3 fish_sauce:4'],
  ['gai_yang', 'ไก่ย่าง', 'grilled chicken (gai yang)', 120, 'chicken:95 sauce:5'],
  ['fried_chicken', 'ไก่ทอด', 'fried chicken', 120, 'chicken:78 flour:12 oil:10'],
  ['moo_ping', 'หมูปิ้ง', 'moo ping (grilled pork skewers)', 90, 'pork:88 sugar:7 sauce:5'],
  ['satay', 'หมูสะเต๊ะ|สะเต๊ะ', 'satay', 150, 'pork:65 coconut_milk:12 peanut:12 sugar:6 sauce:5'],
  ['stir_morning_glory', 'ผัดผักบุ้ง', 'stir-fried morning glory', 150, 'morning_glory:88 oil:8 sauce:4'],
  ['stir_vegetables', 'ผัดผักรวม|ผัดผัก', 'stir-fried mixed vegetables', 150, 'vegetables:90 oil:7 sauce:3'],
  ['cashew_chicken', 'ไก่ผัดเม็ดมะม่วง', 'cashew chicken', 200, 'chicken:55 peanut:14 vegetables:20 oil:6 sauce:5'],
  ['sweet_sour', 'ผัดเปรี้ยวหวาน', 'sweet and sour stir fry', 200, 'pork:30 vegetables:56 oil:5 sugar:5 sauce:4'],
  ['garlic_pork', 'หมูกระเทียม|หมูทอดกระเทียม', 'garlic pork', 120, 'pork:87 oil:8 sauce:5'],
  ['thai_omelette', 'ไข่เจียว', 'Thai omelette', 100, 'egg:82 oil:16 fish_sauce:2'],
  ['fried_egg', 'ไข่ดาว', 'fried egg', 55, 'egg:88 oil:12'],
  ['steamed_fish', 'ปลานึ่ง', 'steamed fish', 200, 'fish:80 vegetables:16 sauce:4'],
  ['fried_fish', 'ปลาทอด', 'fried fish', 150, 'fish:88 oil:12'],
  ['fish_cake', 'ทอดมัน', 'fish cakes (tod mun)', 120, 'fish:72 flour:10 oil:15 fish_sauce:3'],
  ['spring_roll', 'ปอเปี๊ยะทอด|ปอเปี๊ยะ', 'spring rolls', 120, 'flour:30 vegetables:35 glass_noodle:12 minced_pork:10 oil:13'],
  ['mango_sticky_rice', 'ข้าวเหนียวมะม่วง', 'mango sticky rice', 300, 'sticky_rice:40 mango:45 coconut_milk:10 sugar:5'],
  ['banana_coconut', 'กล้วยบวชชี', 'banana in coconut milk', 200, 'banana:45 coconut_milk:30 sugar:8 broth:17'],
];

const toNutrients = (values: Values): Nutrients =>
  Object.fromEntries(NUTRIENT_KEYS.map((k, i) => [k, values[i]])) as Nutrients;

function fillZeros(id: string, per100: Nutrients): Nutrients {
  const out = { ...per100 };
  // A part cannot exceed its whole: under 0.5 g of carbohydrate or fat rounds sugar or saturated fat to zero.
  if (out.satFat === null && out.fat !== null && out.fat < 0.5) out.satFat = 0;
  if (out.sugar === null && out.carb !== null && out.carb < 0.5) out.sugar = 0;
  if (PLANT.has(id)) out.cholesterol ??= 0;
  if (NO_FIBER.has(id)) out.fiber ??= 0;
  if (id === 'oil') out.sodium ??= 0;
  if (id === 'oil') out.sugar ??= 0;
  return out;
}

function fromRecord(id: string): Pick<Food, 'origin' | 'per100' | 'ref'> | null {
  const record = OFFICIAL[id];
  if (!record) return null;
  const { source, code, name, per100 } = record;
  return { origin: 'official', per100: fillZeros(id, per100), ref: { source, code, name } };
}

const ingredients: Food[] = INGREDIENTS.map(([id, names, serving, units = {}, estimate]) => {
  const [name, ...rest] = names.split('|');
  const values = fromRecord(id) ?? { origin: 'estimate' as const, per100: toNutrients(estimate!) };
  return { id, name, aliases: rest, serving, units, ...values };
});

export function fromComponents(components: Component[]): Nutrients {
  return Object.fromEntries(
    NUTRIENT_KEYS.map((k) => {
      let total = 0;
      for (const c of components) {
        const v = ingredients.find((i) => i.id === c.id)?.per100[k];
        if (v === undefined || v === null) return [k, null];
        total += (v * c.percent) / 100;
      }
      return [k, total];
    }),
  ) as Nutrients;
}

const dishes: Food[] = DISHES.map(([id, names, english, serving, recipe]) => {
  const [name, ...aliases] = names.split('|');
  const components = recipe.split(' ').map((part) => {
    const [componentId, percent] = part.split(':');
    return { id: componentId, percent: Number(percent) };
  });
  const values = fromRecord(id) ?? { origin: 'recipe' as const, per100: fromComponents(components) };
  return { id, name, aliases, english, serving, units: {}, components, ...values };
});

// A dish with its own proportions is calculated, so it no longer carries the official record.
export function withRecipe(food: Food, components: Component[]): Food {
  return { ...food, components, per100: fromComponents(components), origin: 'recipe', ref: undefined };
}

// The published repository ships invented values; every label must say so until real records are imported.
export const IS_MOCK = Object.values(OFFICIAL).some((o) => (o.source as string) === 'mock');
const MOCK_LABEL = 'ค่าจำลอง (mock) ไม่ใช่ข้อมูลโภชนาการจริง';
const PUBLISHERS = { inmu: 'สถาบันโภชนาการ ม.มหิดล', anamai: 'กรมอนามัย', mock: MOCK_LABEL };

export function sourceLabel(food: Food): string {
  if (IS_MOCK && food.origin !== 'barcode') return MOCK_LABEL;
  if (food.ref) return `ค่าจาก${PUBLISHERS[food.ref.source]} รหัส ${food.ref.code}: ${food.ref.name}`;
  if (food.origin === 'barcode') return 'ข้อมูลจาก Open Food Facts';
  if (food.origin === 'estimate') return 'ค่าประมาณ ไม่มีในฐานข้อมูลทางการ';
  const estimated = food.components?.some((c) => foodById(c.id)?.origin === 'estimate');
  return estimated ? 'คำนวณจากสูตร มีส่วนผสมบางอย่างเป็นค่าประมาณ' : 'คำนวณจากสูตรด้วยค่าส่วนผสมจากฐานข้อมูลทางการ';
}

export const originLabel = (food: Food): string =>
  IS_MOCK && food.origin !== 'barcode'
    ? 'ค่าจำลอง'
    : { official: 'ข้อมูลทางการ', recipe: 'คำนวณจากสูตร', estimate: 'ค่าประมาณ', barcode: 'Open Food Facts' }[food.origin];

export const FOODS: Food[] = [...dishes, ...ingredients];

export const foodById = (id: string): Food | undefined => FOODS.find((f) => f.id === id);

export const foodByEnglishName = (english: string): Food | undefined => FOODS.find((f) => f.english === english);

export const normalize = (text: string): string => text.replace(/\s+/g, '').toLowerCase();

export function searchFoods(query: string, foods: Food[] = FOODS): Food[] {
  const q = normalize(query);
  if (!q) return foods.slice(0, 30);
  const rank = (f: Food) => {
    const names = [f.name, ...f.aliases, f.english ?? ''].map(normalize);
    if (names.includes(q)) return 0;
    if (names.some((n) => n.startsWith(q))) return 1;
    return names.some((n) => n.includes(q)) ? 2 : 3;
  };
  return foods.filter((f) => rank(f) < 3).sort((a, b) => rank(a) - rank(b));
}
