export const NUTRIENT_KEYS = [
  'kcal',
  'protein',
  'carb',
  'fat',
  'satFat',
  'sugar',
  'fiber',
  'sodium',
  'cholesterol',
] as const;

export type NutrientKey = (typeof NUTRIENT_KEYS)[number];
export type Nutrients = Record<NutrientKey, number | null>;
export type Total = { values: Record<NutrientKey, number>; missing: Record<NutrientKey, number> };

export function scale(per100: Nutrients, grams: number): Nutrients {
  return Object.fromEntries(
    NUTRIENT_KEYS.map((k) => {
      const v = per100[k];
      return [k, v === null ? null : (v * grams) / 100];
    }),
  ) as Nutrients;
}

export function sum(items: Nutrients[]): Total {
  const zero = () => Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, 0])) as Record<NutrientKey, number>;
  const total: Total = { values: zero(), missing: zero() };
  for (const item of items) {
    for (const k of NUTRIENT_KEYS) {
      const v = item[k];
      if (v === null) total.missing[k] += 1;
      else total.values[k] += v;
    }
  }
  return total;
}

export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
