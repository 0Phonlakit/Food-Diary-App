import { useState } from 'react';
import { View } from 'react-native';

import { useStore } from '../../data/store';
import { coachReply, type Topic } from '../../domain/insights';
import { C, Card, Chips, Screen, T } from '../../ui/kit';

const QUESTIONS = [
  ['today', 'วันนี้เป็นยังไง'],
  ['protein', 'โปรตีนพอไหม'],
  ['sodium', 'โซเดียมเกินไหม'],
  ['sugar', 'น้ำตาลเกินไหม'],
] as const;

export default function Coach() {
  const { plan, total } = useStore();
  const [asked, setAsked] = useState<Topic[]>([]);
  if (!plan) return null;
  return (
    <Screen title="โค้ช" footer={<Chips options={QUESTIONS} value={null} onChange={(t) => setAsked((a) => [...a, t])} />}>
      <Card>
        <T>เลือกคำถามด้านล่าง คำตอบคำนวณจากข้อมูลที่คุณบันทึกวันนี้ (ยังไม่ใช่แชต AI)</T>
      </Card>
      {asked.map((topic, i) => (
        <View key={i} style={{ gap: 8 }}>
          <View style={{ alignSelf: 'flex-end', backgroundColor: C.deep, borderRadius: 14, padding: 10 }}>
            <T color="#fff">{QUESTIONS.find(([k]) => k === topic)![1]}</T>
          </View>
          <Card style={{ alignSelf: 'flex-start', maxWidth: '90%' }}>
            <T>{coachReply(topic, plan, total)}</T>
          </Card>
        </View>
      ))}
    </Screen>
  );
}
