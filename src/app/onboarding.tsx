import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useStore } from '../data/store';
import { bmi, bodyFatNavy, computePlan, minKcal, resolvePlan, type Activity, type Goal, type Profile, type Sex } from '../domain/targets';
import { useSave } from '../ui/actions';
import { Button, C, Card, Cell, Chips, Field, fmt, Screen, T } from '../ui/kit';
import { toNumber } from '../ui/portion';

const TITLES = ['ความเป็นส่วนตัว', 'ข้อมูลร่างกาย', 'สัดส่วน (ข้ามได้)', 'กิจกรรมประจำวัน', 'เป้าหมาย', 'ข้อควรระวัง', 'แผนของคุณ'];

const ACTIVITIES: readonly (readonly [Activity, string])[] = [
  ['sedentary', 'นั่งทำงาน'],
  ['light', 'ออกกำลัง 1-3 วัน'],
  ['moderate', '3-5 วัน'],
  ['active', '6-7 วัน'],
  ['veryActive', 'หนักมาก'],
];
const YES_NO = [['no', 'ไม่ใช่'], ['yes', 'ใช่']] as const;

export default function Onboarding() {
  const { settings, saveSettings } = useStore();
  const old = settings.profile;
  const [step, setStep] = useState(0);
  const [sex, setSex] = useState<Sex | null>(old?.sex ?? null);
  const [activity, setActivity] = useState<Activity | null>(old?.activity ?? null);
  const [goal, setGoal] = useState<Goal | null>(old?.goal ?? null);
  const [rate, setRate] = useState(String(old?.rateKgPerWeek ?? 0.5));
  const [pregnant, setPregnant] = useState<'yes' | 'no'>(old?.pregnant ? 'yes' : 'no');
  const [disorder, setDisorder] = useState<'yes' | 'no'>(old?.eatingDisorder ? 'yes' : 'no');
  const [age, setAge] = useState(old ? String(old.age) : '');
  const [height, setHeight] = useState(old ? String(old.heightCm) : '');
  const [weight, setWeight] = useState(old ? String(old.weightKg) : '');
  const [waist, setWaist] = useState('');
  const [neck, setNeck] = useState('');
  const [hip, setHip] = useState('');
  const [fat, setFat] = useState(old?.bodyFatPct ? String(old.bodyFatPct) : '');
  const [kcal, setKcal] = useState(settings.kcalOverride ? String(settings.kcalOverride) : '');
  const { busy, error, save } = useSave();

  const measured =
    sex && toNumber(waist) && toNumber(neck)
      ? bodyFatNavy({ sex, heightCm: toNumber(height), waistCm: toNumber(waist), neckCm: toNumber(neck), hipCm: toNumber(hip) || undefined })
      : null;
  const typedFat = toNumber(fat);
  const bodyFatPct = typedFat >= 3 && typedFat <= 65 ? typedFat : measured ? Math.round(measured * 10) / 10 : undefined;

  const bodyValid =
    !!sex &&
    toNumber(age) >= 10 && toNumber(age) <= 100 &&
    toNumber(height) >= 100 && toNumber(height) <= 230 &&
    toNumber(weight) >= 30 && toNumber(weight) <= 300;

  const profile: Profile | null =
    bodyValid && activity && goal
      ? {
          sex: sex!,
          age: toNumber(age),
          heightCm: toNumber(height),
          weightKg: toNumber(weight),
          activity,
          goal,
          rateKgPerWeek: toNumber(rate),
          pregnant: sex === 'female' && pregnant === 'yes',
          eatingDisorder: disorder === 'yes',
          bodyFatPct,
        }
      : null;
  const base = profile ? computePlan(profile) : null;
  const custom = toNumber(kcal);
  const lowest = profile ? minKcal(profile) : 0;
  const customValid = !kcal || (!!profile && custom >= lowest && custom <= 5000);
  const plan = profile ? resolvePlan(profile, customValid && kcal ? custom : null) : null;

  const canNext = [true, bodyValid, true, !!activity, !!goal, true, !!plan && customValid][step];
  const finish = () =>
    save(async () => {
      await saveSettings({ profile: profile!, kcalOverride: kcal ? custom : null });
      router.replace('/');
    });

  return (
    <Screen
      title={TITLES[step]}
      right={<T size={12} color={C.mute}>{step + 1}/{TITLES.length}</T>}
      footer={
        <>
          <Button
            label={step === 0 ? 'ยินยอมและเริ่มใช้งาน' : step === 6 ? 'เริ่มบันทึก' : 'ถัดไป'}
            disabled={!canNext || busy}
            onPress={() => (step === 6 ? void finish() : setStep(step + 1))}
          />
          {error ? <T color={C.warn}>{error}</T> : null}
          {step > 0 ? <Button plain label="ย้อนกลับ" onPress={() => setStep(step - 1)} /> : null}
        </>
      }>
      {step === 0 ? (
        <Card>
          <T>แอปใช้ข้อมูลสุขภาพของคุณ (เพศ อายุ น้ำหนัก ส่วนสูง สัดส่วน และอาหารที่บันทึก) เพื่อคำนวณเป้าหมายประจำวัน</T>
          <T>ข้อมูลเก็บในเครื่องนี้ ลบได้ทุกเมื่อในหน้า “ฉัน” รูปอาหารส่งไปยังเซิร์ฟเวอร์ที่คุณตั้งค่าเองเมื่อสแกนเท่านั้น</T>
          <T color={C.mute}>ค่าที่ได้เป็นการประมาณ ไม่ใช่คำแนะนำทางการแพทย์</T>
        </Card>
      ) : null}
      {step === 1 ? (
        <Card>
          <Chips options={[['female', 'หญิง'], ['male', 'ชาย']] as const} value={sex} onChange={setSex} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Field label="อายุ (ปี)" value={age} onChangeText={setAge} keyboardType="number-pad" />
            <Field label="ส่วนสูง (ซม.)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" />
            <Field label="น้ำหนัก (กก.)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
          </View>
        </Card>
      ) : null}
      {step === 2 ? (
        <Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Field label="รอบเอว (ซม.)" value={waist} onChangeText={setWaist} keyboardType="decimal-pad" />
            <Field label="รอบคอ (ซม.)" value={neck} onChangeText={setNeck} keyboardType="decimal-pad" />
            {sex === 'female' ? <Field label="สะโพก (ซม.)" value={hip} onChangeText={setHip} keyboardType="decimal-pad" /> : null}
          </View>
          <View style={{ flexDirection: 'row' }}>
            <Field label="หรือ % ไขมันจากเครื่องวัดที่เชื่อถือได้" value={fat} onChangeText={setFat} keyboardType="decimal-pad" />
          </View>
          <T color={C.mute}>{bodyFatPct ? `ไขมันในร่างกาย ${bodyFatPct}%` : 'ไม่กรอกก็ได้ ระบบจะใช้สูตร Mifflin-St Jeor'}</T>
        </Card>
      ) : null}
      {step === 3 ? (
        <Card>
          <Chips options={ACTIVITIES} value={activity} onChange={setActivity} />
        </Card>
      ) : null}
      {step === 4 ? (
        <Card>
          <Chips options={[['lose', 'ลดน้ำหนัก'], ['maintain', 'คงน้ำหนัก'], ['gain', 'เพิ่มน้ำหนัก']] as const} value={goal} onChange={setGoal} />
          {goal && goal !== 'maintain' ? (
            <>
              <T color={C.mute}>ความเร็ว (กก. ต่อสัปดาห์)</T>
              <Chips options={[['0.25', '0.25'], ['0.5', '0.5'], ['0.75', '0.75']] as const} value={rate} onChange={setRate} />
            </>
          ) : null}
        </Card>
      ) : null}
      {step === 5 ? (
        <Card>
          {sex === 'female' ? (
            <>
              <T>ตั้งครรภ์หรือให้นมบุตร</T>
              <Chips options={YES_NO} value={pregnant} onChange={setPregnant} />
            </>
          ) : null}
          <T>มีประวัติโรคการกินผิดปกติ</T>
          <Chips options={YES_NO} value={disorder} onChange={setDisorder} />
          <T color={C.mute}>หากมีโรคประจำตัว เช่น เบาหวาน โรคไต หรือโรคหัวใจ ปรึกษาแพทย์ก่อนปรับอาหาร</T>
        </Card>
      ) : null}
      {step === 6 && plan && base && profile ? (
        <>
          <Card>
            <T size={32} bold center>{fmt(plan.kcal)} kcal</T>
            <T center color={C.mute}>ต่อวัน</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Cell label="BMI" value={Math.round(bmi(profile.weightKg, profile.heightCm))} unit="" />
              <Cell label="BMR" value={plan.bmr} unit="kcal" />
              <Cell label="TDEE" value={plan.tdee} unit="kcal" />
              <Cell label="โปรตีน" value={plan.proteinG} unit="g" />
              <Cell label="คาร์บ" value={plan.carbG} unit="g" />
              <Cell label="ไขมัน" value={plan.fatG} unit="g" />
            </View>
            {plan.warnings.includes('noDeficit') ? <T color={C.warn}>ไม่ตั้งแผนลดพลังงานในกรณีของคุณ ใช้ค่าคงน้ำหนัก ควรปรึกษาแพทย์หรือนักโภชนาการ</T> : null}
            {plan.warnings.includes('floor') ? <T color={C.warn}>ปรับขึ้นเป็นพลังงานขั้นต่ำที่ปลอดภัย</T> : null}
          </Card>
          <Card>
            <View style={{ flexDirection: 'row' }}>
              <Field label="ปรับเป้าเอง (kcal, เว้นว่างได้)" value={kcal} onChangeText={setKcal} keyboardType="number-pad" />
            </View>
            {customValid ? null : <T color={C.warn}>ตั้งได้ {fmt(lowest)} - 5,000 kcal</T>}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
