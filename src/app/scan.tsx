import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image } from 'react-native';

import { useStore } from '../data/store';
import { foodByEnglishName, type Food } from '../domain/foods';
import { fetchWithTimeout } from '../ui/actions';
import { Button, C, Card, Row, Screen, T } from '../ui/kit';
import { useMeal } from '../ui/meal';

export default function Scan() {
  const { settings } = useStore();
  const [meal] = useMeal();
  const [uri, setUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<Food[]>([]);

  const recognise = async (photo: string) => {
    const rendered = await ImageManipulator.manipulate(photo).resize({ width: 768 }).renderAsync();
    const { base64 } = await rendered.saveAsync({ base64: true, format: SaveFormat.JPEG, compress: 0.8 });
    const res = await fetchWithTimeout(`${settings.serverUrl.replace(/\/$/, '')}/scan`, 130_000, {
      method: 'POST',
      headers: { authorization: `Bearer ${settings.serverToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ image: base64 }),
    });
    const body = (await res.json()) as { names?: string[]; error?: string };
    if (!res.ok || !body.names) throw new Error(body.error ?? `HTTP ${res.status}`);
    return body.names.flatMap((n) => foodByEnglishName(n) ?? []);
  };

  const pick = async (source: 'camera' | 'library') => {
    setError(null);
    try {
      if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        throw new Error('ยังไม่ได้รับอนุญาตให้ใช้กล้อง เปิดได้ในการตั้งค่าเครื่อง');
      }
      const launch = source === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const result = await launch({ mediaTypes: ['images'], quality: 0.8 });
      if (result.canceled) return;
      setUri(result.assets[0].uri);
      setMatches([]);
      setBusy(true);
      setMatches(await recognise(result.assets[0].uri));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const ready = !!settings.serverUrl;
  return (
    <Screen title="ถ่ายรูปอาหาร" back>
      {ready ? null : (
        <Card>
          <T bold>ยังไม่ได้ตั้งค่าเซิร์ฟเวอร์ AI</T>
          <T color={C.mute}>ใส่ที่อยู่และรหัสของเซิร์ฟเวอร์สแกนในหน้า “ฉัน”</T>
          <Button plain label="ไปตั้งค่า" onPress={() => router.push('/profile')} />
        </Card>
      )}
      {uri ? <Image source={{ uri }} style={{ width: '100%', height: 220, borderRadius: 18 }} accessibilityLabel="รูปอาหาร" /> : null}
      <Button label="ถ่ายรูป" disabled={!ready || busy} onPress={() => void pick('camera')} />
      <Button plain label="เลือกจากคลังภาพ" disabled={!ready || busy} onPress={() => void pick('library')} />
      {busy ? (
        <Card>
          <ActivityIndicator color={C.blue} />
          <T center color={C.mute}>กำลังวิเคราะห์ อาจใช้เวลาเป็นนาทีในครั้งแรก</T>
        </Card>
      ) : null}
      {error ? <T color={C.warn}>สแกนไม่สำเร็จ: {error}</T> : null}
      {matches.length ? (
        <Card>
          <T bold>AI เดาว่าเป็น</T>
          {matches.map((food) => (
            <Row
              key={food.id}
              title={food.name}
              right={<T>›</T>}
              onPress={() => router.push({ pathname: '/portion', params: { id: food.id, meal } })}
            />
          ))}
        </Card>
      ) : null}
      <Button plain label="ไม่ใช่ ค้นหาเอง" onPress={() => router.push({ pathname: '/search', params: { meal } })} />
    </Screen>
  );
}
