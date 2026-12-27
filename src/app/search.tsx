import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { composeFood } from '../domain/compose';
import { normalize, originLabel, searchFoods } from '../domain/foods';
import { Card, Field, fmt, Row, Screen, T, C } from '../ui/kit';

export default function Search() {
  const { meal } = useLocalSearchParams<{ meal?: string }>();
  const [query, setQuery] = useState('');
  const matches = searchFoods(query);
  const typed = matches.some((f) => normalize(f.name) === normalize(query)) ? null : composeFood(query);
  const results = typed ? [typed, ...matches] : matches;
  return (
    <Screen title="ค้นหาอาหาร" back>
      <Field label="ชื่ออาหาร" value={query} onChangeText={setQuery} placeholder="เช่น ข้าว, ผัดไทย" autoFocus />
      <Card>
        {results.length === 0 ? <T color={C.mute}>ไม่พบ ลองคำที่สั้นลง</T> : null}
        {results.map((food) => (
          <Row
            key={food.id}
            title={food.name}
            sub={`${fmt((food.per100.kcal ?? 0) * food.serving / 100)} kcal ต่อ ${food.serving} g · ${originLabel(food)}`}
            right={<T>›</T>}
            onPress={() => router.push({ pathname: '/portion', params: { id: food.id, ...(meal ? { meal } : {}) } })}
          />
        ))}
      </Card>
    </Screen>
  );
}
