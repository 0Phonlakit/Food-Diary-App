import { useState } from 'react';
import { View } from 'react-native';

import { useStore } from '../../data/store';
import { adaptiveTdee } from '../../domain/insights';
import { dayKey } from '../../domain/nutrients';
import { suggestTarget } from '../../domain/targets';
import { Button, C, Card, Field, fmt, Row, Screen, T } from '../../ui/kit';
import { toNumber } from '../../ui/portion';

export default function Progress() {
  const { plan, entries, logs, addLog, saveSettings, settings } = useStore();
  const [weight, setWeight] = useState('');
  if (!plan) return null;

  const intake = new Map<string, number>();
  for (const e of entries) intake.set(e.day, (intake.get(e.day) ?? 0) + (e.nutrients.kcal ?? 0));
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return { day: dayKey(date), label: date.toLocaleDateString('th-TH', { weekday: 'narrow' }), kcal: intake.get(dayKey(date)) ?? 0 };
  });
  const top = Math.max(plan.kcal, ...week.map((d) => d.kcal));
  const logged = week.filter((d) => d.kcal > 0);
  const weights = logs.filter((l) => l.kind === 'weight').map((l) => ({ day: l.day, kg: l.value }));
  // Today is still being logged, so it is left out of the average.
  const past = [...intake].filter(([day]) => day !== week[6].day).map(([day, kcal]) => ({ day, kcal }));
  const tdee = adaptiveTdee(past, weights);
  const suggested = tdee === null || !settings.profile ? null : suggestTarget(tdee, settings.profile);

  return (
    <Screen title="ความคืบหน้า">
      <Card>
        <T bold>แคลอรี 7 วัน</T>
        <View style={{ flexDirection: 'row', height: 120, alignItems: 'flex-end', justifyContent: 'space-between' }}>
          {week.map((d) => (
            <View key={d.day} style={{ alignItems: 'center', gap: 4 }} accessibilityLabel={`${d.day} ${fmt(d.kcal)} kcal`}>
              <View style={{ width: 22, height: (d.kcal / top) * 100 + 2, borderRadius: 6, backgroundColor: d.kcal > plan.kcal ? C.warn : C.blue }} />
              <T size={11} color={C.mute}>{d.label}</T>
            </View>
          ))}
        </View>
        <T size={12} color={C.mute}>
          {logged.length ? `เฉลี่ย ${fmt(logged.reduce((s, d) => s + d.kcal, 0) / logged.length)} kcal จาก ${logged.length} วันที่บันทึก` : 'ยังไม่มีข้อมูล'} · เป้า {fmt(plan.kcal)}
        </T>
      </Card>
      <Card>
        <T bold>น้ำหนัก</T>
        {weights.slice(-7).map((w, i) => (
          <Row key={i} title={w.day} right={<T bold>{w.kg} กก.</T>} />
        ))}
        {weights.length ? null : <T color={C.mute}>ชั่งตอนเช้าเป็นประจำเพื่อดูแนวโน้ม</T>}
        <View style={{ flexDirection: 'row' }}>
          <Field label="น้ำหนักวันนี้ (กก.)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
        </View>
        <Button
          plain
          label="บันทึกน้ำหนัก"
          disabled={toNumber(weight) < 30 || toNumber(weight) > 300}
          onPress={() => void addLog('weight', toNumber(weight)).then(() => setWeight(''))}
        />
      </Card>
      <Card>
        <T bold>TDEE จากข้อมูลจริง</T>
        {suggested === null ? (
          <T color={C.mute}>ต้องมีอาหารอย่างน้อย 14 วัน และน้ำหนักที่ห่างกัน 14 วันขึ้นไป</T>
        ) : (
          <>
            <T>TDEE ประมาณ {fmt(tdee!)} kcal · เป้าที่แนะนำ {fmt(suggested)} kcal</T>
            <Button
              label="ใช้เป้าใหม่"
              disabled={suggested === settings.kcalOverride}
              onPress={() => void saveSettings({ kcalOverride: suggested })}
            />
          </>
        )}
      </Card>
    </Screen>
  );
}
