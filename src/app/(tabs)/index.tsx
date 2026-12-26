import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { Entry, Meal } from '../../data/db';
import { useStore } from '../../data/store';
import { dayKey } from '../../domain/nutrients';
import { useSave } from '../../ui/actions';
import { Bar, Button, C, Card, Cell, Field, fmt, Ring, Row, Screen, T } from '../../ui/kit';
import { toNumber } from '../../ui/portion';

const MEALS: [Meal, string, string][] = [
  ['breakfast', 'มื้อเช้า', '🌅'],
  ['lunch', 'มื้อกลางวัน', '☀️'],
  ['dinner', 'มื้อเย็น', '🌙'],
  ['snack', 'ของว่าง', '🍪'],
];

function WeekStrip() {
  const { day, pickDay } = useStore();
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return { key: dayKey(date), weekday: date.toLocaleDateString('th-TH', { weekday: 'narrow' }), number: date.getDate() };
  });
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {week.map((d) => {
        const on = d.key === day;
        return (
          <Pressable
            key={d.key}
            accessibilityRole="button"
            accessibilityLabel={`ดูวันที่ ${d.key}`}
            accessibilityState={{ selected: on }}
            onPress={() => pickDay(d.key)}
            style={{ width: 44, paddingVertical: 6, borderRadius: 14, alignItems: 'center', backgroundColor: on ? C.deep : '#fff' }}>
            <T size={11} color={on ? '#fff' : C.mute}>{d.weekday}</T>
            <T bold color={on ? '#fff' : C.ink}>{d.number}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

function EntryRow({ entry }: { entry: Entry }) {
  const { resizeEntry, removeEntry } = useStore();
  const [grams, setGrams] = useState<string | null>(null);
  const { busy, error, save } = useSave();
  return (
    <View style={{ gap: 6 }}>
      <Row
        title={entry.name}
        sub={`${fmt(entry.grams)} g · ${fmt(entry.nutrients.kcal ?? 0)} kcal · แตะเพื่อแก้`}
        onPress={() => setGrams(grams === null ? String(Math.round(entry.grams)) : null)}
      />
      {grams === null ? null : (
        <>
          <View style={{ flexDirection: 'row' }}>
            <Field label={`ปริมาณ ${entry.name} (g)`} value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
          </View>
          <Button
            label="บันทึกปริมาณ"
            disabled={busy || !toNumber(grams)}
            onPress={() => void save(async () => {
              await resizeEntry(entry, toNumber(grams));
              setGrams(null);
            })}
          />
          <Button plain label={`ลบ ${entry.name}`} disabled={busy} onPress={() => void save(() => removeEntry(entry.id))} />
        </>
      )}
      {error ? <T color={C.warn}>{error}</T> : null}
    </View>
  );
}

export default function Today() {
  const { plan, total, dayEntries, day, today, logged, addLog } = useStore();
  const { busy, error, save } = useSave();
  if (!plan) return null;
  const eaten = total.values.kcal;
  const left = plan.kcal - eaten;
  const water = logged('water');
  const nutrient = (label: string, key: 'sugar' | 'fiber' | 'cholesterol' | 'sodium', max: number, unit: string) => (
    <Cell label={label} value={total.values[key]} max={max} unit={unit} partial={total.missing[key] > 0} />
  );

  return (
    <Screen
      title={day === today ? 'วันนี้' : 'บันทึกย้อนหลัง'}
      right={<T size={12} color={C.mute}>{new Date(`${day}T12:00:00`).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</T>}>
      <WeekStrip />
      <Card>
        <Ring value={eaten} max={plan.kcal} label={fmt(Math.abs(left))} caption={left >= 0 ? 'kcal เหลือ' : 'kcal เกินเป้า'} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <T center color={C.mute}>เป้า {fmt(plan.kcal)}</T>
          <T center color={C.mute}>กิน {fmt(eaten)}</T>
          <T center color={C.mute}>เผาผลาญ {fmt(logged('exercise'))}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Cell label="โปรตีน" value={total.values.protein} max={plan.proteinG} unit="g" color={C.protein} />
          <Cell label="คาร์บ" value={total.values.carb} max={plan.carbG} unit="g" color={C.carb} />
          <Cell label="ไขมัน" value={total.values.fat} max={plan.fatG} unit="g" color={C.fat} />
        </View>
      </Card>

      <Pressable accessibilityRole="button" accessibilityLabel="รายละเอียดสารอาหาร" onPress={() => router.push('/nutrients')}>
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {nutrient('น้ำตาล', 'sugar', plan.sugarG, 'g')}
          {nutrient('ใยอาหาร', 'fiber', plan.fiberG, 'g')}
          {nutrient('คอเลสเตอรอล', 'cholesterol', plan.cholesterolMg, 'mg')}
          {nutrient('โซเดียม', 'sodium', plan.sodiumMg, 'mg')}
          <T size={12} color={C.deep}>ดูรายละเอียด ›</T>
        </Card>
      </Pressable>

      {MEALS.map(([meal, label, icon]) => {
        const items = dayEntries.filter((e) => e.meal === meal);
        return (
          <Card key={meal}>
            <Row
              icon={icon}
              title={label}
              sub={items.length ? `${fmt(items.reduce((s, e) => s + (e.nutrients.kcal ?? 0), 0))} kcal` : 'ยังไม่ได้บันทึก'}
              right={<T size={22} color={C.deep}>＋</T>}
              onPress={() => router.push({ pathname: '/add', params: { meal } })}
            />
            {items.map((e) => (
              <EntryRow key={e.id} entry={e} />
            ))}
          </Card>
        );
      })}

      <Card>
        <Row icon="💧" title="น้ำดื่ม" sub={`${fmt(water)} / 2,000 ml`} />
        <Bar value={water} max={2000} />
        <Button plain label="+ 250 ml" disabled={busy} onPress={() => void save(() => addLog('water', 250))} />
        {error ? <T color={C.warn}>{error}</T> : null}
      </Card>
      <Card>
        <Row icon="🏃" title="กิจกรรมและก้าวเดิน" sub={`${fmt(logged('steps'))} ก้าว`} onPress={() => router.push('/activity')} right={<T>›</T>} />
      </Card>
    </Screen>
  );
}
