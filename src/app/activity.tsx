import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useStore } from '../data/store';
import { exerciseKcal } from '../domain/insights';
import { Button, C, Card, Chips, Field, fmt, Row, Screen, T } from '../ui/kit';
import { toNumber } from '../ui/portion';

const SPORTS = [
  ['walk', 'เดินเร็ว', 4.3],
  ['run', 'วิ่ง', 8],
  ['bike', 'ปั่นจักรยาน', 6.8],
  ['swim', 'ว่ายน้ำ', 6],
  ['weights', 'เวทเทรนนิง', 5],
  ['yoga', 'โยคะ', 2.5],
] as const;

export default function ActivityScreen() {
  const { settings, logs, day, today, logged, addLog, removeLog } = useStore();
  const [sport, setSport] = useState<(typeof SPORTS)[number][0]>('walk');
  const [minutes, setMinutes] = useState('30');
  const [steps, setSteps] = useState('');
  if (!settings.profile) return null;
  const [, label, met] = SPORTS.find(([key]) => key === sport)!;
  const kcal = exerciseKcal(met, settings.profile.weightKg, toNumber(minutes));

  return (
    <Screen title="กิจกรรม" back>
      <Card>
        <Row icon="👟" title={`${fmt(logged('steps'))} ก้าววันนี้`} sub="ยังไม่เชื่อม Apple Health / Health Connect กรอกเองได้" />
        <View style={{ flexDirection: 'row' }}>
          <Field label="เพิ่มจำนวนก้าว" value={steps} onChangeText={setSteps} keyboardType="number-pad" />
        </View>
        <Button
          plain
          label="บันทึกก้าว"
          disabled={!toNumber(steps)}
          onPress={() => void addLog('steps', Math.round(toNumber(steps))).then(() => setSteps(''))}
        />
      </Card>
      <Card>
        <T bold>บันทึกการออกกำลังกาย</T>
        <Chips options={SPORTS.map(([key, name]) => [key, name] as const)} value={sport} onChange={setSport} />
        <View style={{ flexDirection: 'row' }}>
          <Field label="เวลา (นาที)" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" />
        </View>
        <Button label={`บันทึก · ประมาณ ${fmt(kcal)} kcal`} disabled={!kcal} onPress={() => void addLog('exercise', kcal, `${label} ${toNumber(minutes)} นาที`)} />
        <T size={12} color={C.mute}>ไม่นำไปบวกเพิ่มในเป้าแคลอรี เพราะระดับกิจกรรมรวมไว้แล้ว</T>
      </Card>
      <Card>
        {day === today ? null : <T color={C.warn}>กำลังดูและบันทึกของวันที่ {day}</T>}
        {logs.filter((l) => l.day === day && l.kind === 'exercise').map((l) => (
          <Row
            key={l.id}
            title={l.note}
            sub={`${fmt(l.value)} kcal`}
            right={
              <Pressable accessibilityRole="button" accessibilityLabel={`ลบ ${l.note}`} hitSlop={12} onPress={() => void removeLog(l.id)}>
                <T color={C.mute}>✕</T>
              </Pressable>
            }
          />
        ))}
        {logged('exercise') ? null : <T color={C.mute}>ยังไม่มีการออกกำลังกายวันนี้</T>}
      </Card>
    </Screen>
  );
}
