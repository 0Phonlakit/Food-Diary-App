import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import type { Meal } from '../data/db';

export const MEAL_OPTIONS = [
  ['breakfast', 'เช้า'],
  ['lunch', 'กลางวัน'],
  ['dinner', 'เย็น'],
  ['snack', 'ว่าง'],
] as const;

function mealNow(): Meal {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  return hour < 21 ? 'dinner' : 'snack';
}

export function useMeal() {
  const { meal } = useLocalSearchParams<{ meal?: Meal }>();
  return useState<Meal>(meal ?? mealNow());
}
