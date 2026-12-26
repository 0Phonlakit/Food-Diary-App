export type Sex = 'male' | 'female';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type Goal = 'lose' | 'maintain' | 'gain';
export type Warning = 'floor' | 'noDeficit';

export type Profile = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: Goal;
  rateKgPerWeek: number;
  pregnant: boolean;
  eatingDisorder: boolean;
  bodyFatPct?: number;
};

export type Plan = {
  bmr: number;
  tdee: number;
  kcal: number;
  proteinG: number;
  fatG: number;
  carbG: number;
  sodiumMg: number;
  sugarG: number;
  fiberG: number;
  cholesterolMg: number;
  satFatG: number;
  warnings: Warning[];
};

export const ACTIVITY_FACTORS: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

const KCAL_PER_KG = 7700;
const PROTEIN_G_PER_KG = 1.6;
const FAT_ENERGY_SHARE = 0.25;
const FLOOR_KCAL: Record<Sex, number> = { male: 1500, female: 1200 };
const MIN_BMI = 18.5;

export function bmi(weightKg: number, heightCm: number): number {
  return weightKg / (heightCm / 100) ** 2;
}

export function bodyFatNavy(m: {
  sex: Sex;
  heightCm: number;
  waistCm: number;
  neckCm: number;
  hipCm?: number;
}): number | null {
  const male = m.sex === 'male';
  if (!male && m.hipCm === undefined) return null;
  const girth = male ? m.waistCm - m.neckCm : m.waistCm + (m.hipCm ?? 0) - m.neckCm;
  if (girth <= 0 || m.heightCm <= 0) return null;
  const [a, b, c] = male ? [1.0324, 0.19077, 0.15456] : [1.29579, 0.35004, 0.221];
  const pct = 495 / (a - b * Math.log10(girth) + c * Math.log10(m.heightCm)) - 450;
  return pct > 2 && pct < 70 ? pct : null;
}

export function computePlan(p: Profile): Plan {
  const bmr =
    p.bodyFatPct !== undefined
      ? 370 + 21.6 * p.weightKg * (1 - p.bodyFatPct / 100)
      : 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * ACTIVITY_FACTORS[p.activity];
  const warnings: Warning[] = [];

  const rate = Math.min(0.75, Math.max(0.25, p.rateKgPerWeek));
  const delta = (rate * KCAL_PER_KG) / 7;
  let kcal = tdee;
  if (p.goal === 'gain') kcal = tdee + delta;
  if (p.goal === 'lose') {
    const blocked = p.age < 18 || p.pregnant || p.eatingDisorder || bmi(p.weightKg, p.heightCm) <= MIN_BMI;
    if (blocked) {
      warnings.push('noDeficit');
    } else {
      kcal = tdee - delta;
      if (kcal < FLOOR_KCAL[p.sex]) {
        kcal = FLOOR_KCAL[p.sex];
        warnings.push('floor');
      }
    }
  }
  return {
    bmr,
    tdee,
    ...macros(Math.round(kcal / 10) * 10, p.weightKg),
    sodiumMg: 2000,
    sugarG: 24,
    fiberG: 25,
    cholesterolMg: 300,
    warnings,
  };
}

function macros(kcal: number, weightKg: number) {
  const proteinG = Math.round(weightKg * PROTEIN_G_PER_KG);
  return {
    kcal,
    proteinG,
    fatG: Math.round((kcal * FAT_ENERGY_SHARE) / 9),
    carbG: Math.max(0, Math.round((kcal * (1 - FAT_ENERGY_SHARE) - proteinG * 4) / 4)),
    satFatG: Math.round((kcal * 0.1) / 9),
  };
}

// The lowest target a user may set: maintenance when a deficit is not allowed.
export function minKcal(p: Profile): number {
  const plan = computePlan({ ...p, goal: 'lose' });
  return plan.warnings.includes('noDeficit') ? plan.kcal : FLOOR_KCAL[p.sex];
}

export function resolvePlan(p: Profile, override: number | null): Plan {
  const plan = computePlan(p);
  return override ? { ...plan, ...macros(Math.max(override, minKcal(p)), p.weightKg) } : plan;
}

export function suggestTarget(measuredTdee: number, p: Profile): number {
  const base = computePlan(p);
  const target = Math.round((measuredTdee - (base.tdee - base.kcal)) / 10) * 10;
  return Math.max(target, minKcal(p));
}
