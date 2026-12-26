import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useStore } from '../../data/store';
import { bmi } from '../../domain/targets';
import { Button, C, Card, Field, fmt, Row, Screen, T } from '../../ui/kit';

export default function ProfileScreen() {
  const { settings, plan, saveSettings, wipe } = useStore();
  const [serverUrl, setServerUrl] = useState(settings.serverUrl);
  const [serverToken, setServerToken] = useState(settings.serverToken);
  const [confirming, setConfirming] = useState(false);
  const profile = settings.profile;
  if (!profile || !plan) return null;

  return (
    <Screen title="ฉัน">
      <Card>
        <Row icon="🎯" title={`${fmt(plan.kcal)} kcal ต่อวัน`} sub={`P ${plan.proteinG} · C ${plan.carbG} · F ${plan.fatG} g`} />
        <Row icon="📏" title={`${profile.weightKg} กก. · ${profile.heightCm} ซม.`} sub={`BMI ${bmi(profile.weightKg, profile.heightCm).toFixed(1)} · TDEE ${fmt(plan.tdee)} kcal`} />
        <Button plain label="แก้ไขข้อมูลและเป้าหมาย" onPress={() => router.push('/onboarding')} />
      </Card>
      <Card>
        <T bold>เซิร์ฟเวอร์ AI</T>
        <View style={{ flexDirection: 'row' }}>
          <Field label="ที่อยู่ เช่น https://your-service.onrender.com" value={serverUrl} onChangeText={setServerUrl} autoCapitalize="none" autoCorrect={false} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          <Field label="รหัสเชื่อมต่อ" value={serverToken} onChangeText={setServerToken} secureTextEntry autoCapitalize="none" />
        </View>
        <Button plain label="บันทึกการเชื่อมต่อ" onPress={() => void saveSettings({ serverUrl: serverUrl.trim(), serverToken })} />
        {settings.serverUrl ? <T size={12} color={C.good}>บันทึกแล้ว: {settings.serverUrl}</T> : null}
      </Card>
      <Card>
        <T bold>ข้อมูลของฉัน</T>
        <T size={12} color={C.mute}>เก็บในเครื่องนี้เท่านั้น ยังไม่มีบัญชีหรือการซิงก์</T>
        {confirming ? (
          <>
            <T color={C.warn}>ลบอาหาร น้ำหนัก กิจกรรม และข้อมูลส่วนตัวทั้งหมด กู้คืนไม่ได้</T>
            <Button label="ยืนยันลบทั้งหมด" onPress={() => void wipe()} />
            <Button plain label="ยกเลิก" onPress={() => setConfirming(false)} />
          </>
        ) : (
          <Button plain label="ลบข้อมูลทั้งหมด" onPress={() => setConfirming(true)} />
        )}
      </Card>
    </Screen>
  );
}
