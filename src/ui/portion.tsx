import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useStore } from '../data/store';
import { foodById, sourceLabel, withRecipe, type Food } from '../domain/foods';
import { scale } from '../domain/nutrients';
import { useSave } from './actions';
import { useMeal, MEAL_OPTIONS } from './meal';
import { Button, C, Card, Cell, Chips, Field, fmt, Screen, T } from './kit';

export const toNumber = (text: string): number => {
  const n = Number(text.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const defaultSplit = (food: Food, grams: number): string[] =>
  food.components!.map((c) => String(Math.round((grams * c.percent) / 100)));

// A custom split replaces the total: the weight is then the sum of the parts.
export function applySplit(food: Food, split: string[]): { food: Food; grams: number } {
  const parts = split.map(toNumber);
  const grams = parts.reduce((a, b) => a + b, 0);
  if (grams <= 0) return { food, grams };
  const components = food.components!.map((c, i) => ({ id: c.id, percent: (parts[i] / grams) * 100 }));
  return { food: withRecipe(food, components), grams };
}

export function SplitFields({ food, split, onChange }: {
  food: Food;
  split: string[];
  onChange: (split: string[]) => void;
}) {
  return split.map((value, i) => (
    <View key={food.components![i].id} style={{ flexDirection: 'row' }}>
      <Field
        label={`${foodById(food.components![i].id)!.name} (g)`}
        value={value}
        keyboardType="decimal-pad"
        onChangeText={(v) => onChange(split.map((old, j) => (j === i ? v : old)))}
      />
    </View>
  ));
}

export function Portion({ food, note }: { food: Food; note?: string }) {
  const { addFoods } = useStore();
  const [meal, setMeal] = useMeal();
  const [amount, setAmount] = useState(String(food.serving));
  const [split, setSplit] = useState<string[] | null>(null);

  const { busy, error, save } = useSave();
  const { food: eaten, grams } = split ? applySplit(food, split) : { food, grams: toNumber(amount) };
  const values = scale(eaten.per100, grams);

  const record = () =>
    save(async () => {
      await addFoods(meal, [{ food: eaten, grams }]);
      router.dismissTo('/');
    });

  return (
    <Screen
      title={food.name}
      back
      footer={
        <>
          {error ? <T color={C.warn}>{error}</T> : null}
          <Button label="บันทึก" disabled={busy || grams <= 0} onPress={() => void record()} />
        </>
      }>
      <Chips options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
      <Card>
        {split ? (
          <T bold>รวม {fmt(grams)} g</T>
        ) : (
          <Field label="ปริมาณ (กรัม หรือ มล.)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
        )}
        <Chips
          options={[
            [String(food.serving), `1 ส่วน (${food.serving} g)`],
            ...Object.entries(food.units).filter(([, g]) => g !== food.serving).map(([u, g]) => [String(g), `1 ${u} (${g} g)`] as const),
            [String(food.serving / 2), 'ครึ่งส่วน'],
          ]}
          value={amount}
          onChange={(v) => {
            setSplit(null);
            setAmount(v);
          }}
        />
        {food.components ? (
          <Button
            plain
            label={split ? 'ใช้สัดส่วนมาตรฐาน' : 'ปรับส่วนผสมเอง'}
            onPress={() => setSplit(split ? null : defaultSplit(food, grams))}
          />
        ) : null}
        {split ? <SplitFields food={food} split={split} onChange={setSplit} /> : null}
      </Card>
      <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {(
          [
            ['พลังงาน', 'kcal', 'kcal'],
            ['โปรตีน', 'protein', 'g'],
            ['คาร์บ', 'carb', 'g'],
            ['ไขมัน', 'fat', 'g'],
            ['ไขมันอิ่มตัว', 'satFat', 'g'],
            ['น้ำตาล', 'sugar', 'g'],
            ['ใยอาหาร', 'fiber', 'g'],
            ['โซเดียม', 'sodium', 'mg'],
            ['คอเลสเตอรอล', 'cholesterol', 'mg'],
          ] as const
        ).map(([label, key, unit]) =>
          values[key] === null ? (
            <View key={key} style={{ flexBasis: '30%', flexGrow: 1 }}>
              <T size={12} color={C.mute}>{label}</T>
              <T size={12} color={C.mute}>ไม่มีข้อมูล</T>
            </View>
          ) : (
            <Cell key={key} label={label} value={values[key]} unit={unit} />
          ),
        )}
      </Card>
      <T size={12} color={C.mute}>{sourceLabel(eaten)}</T>
      {note ? <T size={12} color={C.mute}>{note}</T> : null}
    </Screen>
  );
}
