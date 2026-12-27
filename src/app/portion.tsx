import { Redirect, useLocalSearchParams } from 'expo-router';

import { composedNote, resolveFood } from '../domain/compose';
import { Portion } from '../ui/portion';

export default function PortionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const food = resolveFood(id);
  if (!food) return <Redirect href="/search" />;
  return <Portion food={food} note={food.id.startsWith('typed:') ? composedNote(food) : 'ร้านแต่ละร้านปรุงต่างกัน ค่าจริงอาจต่างจากนี้'} />;
}
