import { Redirect, useLocalSearchParams } from 'expo-router';

import { foodById } from '../domain/foods';
import { Portion } from '../ui/portion';

export default function PortionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const food = foodById(id);
  if (!food) return <Redirect href="/search" />;
  return <Portion food={food} note="ร้านแต่ละร้านปรุงต่างกัน ค่าจริงอาจต่างจากนี้" />;
}
