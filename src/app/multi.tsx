import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useStore } from '../data/store';
import { composedNote } from '../domain/compose';
import { searchFoods, type Food } from '../domain/foods';
import { scale, sum } from '../domain/nutrients';
import { parseMeal } from '../domain/parse';
import { useSave } from '../ui/actions';
import { Button, C, Card, Cell, Chips, Field, fmt, Row, Screen, T } from '../ui/kit';
import { MEAL_OPTIONS, useMeal } from '../ui/meal';
import { applySplit, defaultSplit, SplitFields, toNumber } from '../ui/portion';

type Draft = {
  name: string;
  food: Food | null;
  grams: string;
  composed: boolean;
  split: string[] | null;
  query: string | null;
};

const resolve = (d: Draft): { food: Food; grams: number } | null => {
  if (!d.food) return null;
  const item = d.split ? applySplit(d.food, d.split) : { food: d.food, grams: toNumber(d.grams) };
  return item.grams > 0 ? item : null;
};

export default function Multi() {
  const { addFoods } = useStore();
  const [meal, setMeal] = useMeal();
  const [text, setText] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const { busy, error, save } = useSave();

  const read = () =>
    setDrafts(
      parseMeal(text).map((i) => ({
        name: i.name,
        food: i.food,
        grams: i.grams === null ? '' : String(i.grams),
        composed: i.composed,
        split: null,
        query: null,
      })),
    );
  const update = (index: number, patch: Partial<Draft>) =>
    setDrafts(drafts.map((d, i) => (i === index ? { ...d, ...patch } : d)));

  const ready = drafts.flatMap((d) => resolve(d) ?? []);
  const total = sum(ready.map((r) => scale(r.food.per100, r.grams)));
  const record = () =>
    save(async () => {
      await addFoods(meal, ready);
      router.dismissTo('/');
    });

  return (
    <Screen
      title="พิมพ์หลายรายการ"
      back
      footer={
        drafts.length ? (
          <>
            {error ? <T color={C.warn}>{error}</T> : null}
            {ready.length < drafts.length ? (
              <T size={12} color={C.warn}>มี {drafts.length - ready.length} รายการที่ยังไม่ครบ จะไม่ถูกบันทึก</T>
            ) : null}
            <Button label={`บันทึก ${ready.length} รายการ · ${fmt(total.values.kcal)} kcal`} disabled={busy || !ready.length} onPress={() => void record()} />
          </>
        ) : null
      }>
      <Chips options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
      <Field
        label="คั่นแต่ละรายการด้วย , หรือขึ้นบรรทัดใหม่"
        multiline
        value={text}
        onChangeText={setText}
        placeholder="ข้าว 3 ทัพพี, อกไก่ 0.1 กิโลกรัม"
      />
      <Button plain label="อ่านรายการ" disabled={!text.trim()} onPress={read} />
      {drafts.map((d, i) => {
        const item = resolve(d);
        const searching = d.query !== null || !d.food;
        return (
          <Card key={i}>
            <Row
              title={d.food?.name ?? d.name}
              sub={d.food ? `จาก “${d.name}”` : 'ไม่พบในฐานข้อมูล ค้นหารายการที่ใกล้เคียง'}
              right={<T bold>{item ? `${fmt(((item.food.per100.kcal ?? 0) * item.grams) / 100)} kcal` : '?'}</T>}
            />
            {d.food && d.composed ? <T size={12} color={C.warn}>{composedNote(d.food)}</T> : null}
            {searching ? (
              <>
                <View style={{ flexDirection: 'row' }}>
                  <Field label={`ค้นหาแทน “${d.name}”`} value={d.query ?? ''} onChangeText={(query) => update(i, { query })} />
                </View>
                <Chips
                  options={searchFoods(d.query || d.name.slice(0, 3)).slice(0, 6).map((f) => [f.id, f.name] as const)}
                  value={null}
                  onChange={(id) =>
                    update(i, { food: searchFoods(d.query || d.name.slice(0, 3)).find((f) => f.id === id)!, composed: false, split: null, query: null })
                  }
                />
              </>
            ) : (
              <Button plain label="เปลี่ยนรายการ" onPress={() => update(i, { query: '' })} />
            )}
            {d.split && d.food ? (
              <SplitFields food={d.food} split={d.split} onChange={(split) => update(i, { split })} />
            ) : (
              <View style={{ flexDirection: 'row' }}>
                <Field label="กรัม / มล." value={d.grams} keyboardType="decimal-pad" onChangeText={(grams) => update(i, { grams })} />
              </View>
            )}
            {d.food?.components ? (
              <Button
                plain
                label={d.split ? 'ใช้สัดส่วนมาตรฐาน' : 'ปรับส่วนผสมเอง'}
                onPress={() => update(i, { split: d.split ? null : defaultSplit(d.food!, toNumber(d.grams)) })}
              />
            ) : null}
            <Button plain label="ลบรายการนี้" onPress={() => setDrafts(drafts.filter((_, j) => j !== i))} />
          </Card>
        );
      })}
      {drafts.length ? (
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {(
            [
              ['โปรตีน', 'protein', 'g'],
              ['คาร์บ', 'carb', 'g'],
              ['ไขมัน', 'fat', 'g'],
              ['โซเดียม', 'sodium', 'mg'],
              ['น้ำตาล', 'sugar', 'g'],
              ['ใยอาหาร', 'fiber', 'g'],
            ] as const
          ).map(([label, key, unit]) => (
            <Cell key={key} label={label} value={total.values[key]} unit={unit} partial={total.missing[key] > 0} />
          ))}
          {Object.values(total.missing).some((n) => n > 0) ? (
            <T size={12} color={C.mute}>บางรายการไม่มีข้อมูล ยอดจริงอาจสูงกว่านี้</T>
          ) : null}
        </Card>
      ) : null}
    </Screen>
  );
}
