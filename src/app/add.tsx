import { router, useLocalSearchParams } from 'expo-router';

import { Card, Row, Screen, T } from '../ui/kit';

const WAYS = [
  ['/scan', '📷', 'ถ่ายรูปอาหาร', 'AI เดาชื่อ 3 อันดับ แล้วคุณใส่ปริมาณ'],
  ['/search', '🔎', 'ค้นหาและใส่ปริมาณเอง', 'เลือกจากฐานข้อมูลอาหาร'],
  ['/multi', '📝', 'พิมพ์หลายรายการ', 'เช่น ข้าว 3 ทัพพี, อกไก่ 100 กรัม'],
  ['/barcode', '🏷️', 'สแกนบาร์โค้ด', 'สินค้าบรรจุภัณฑ์'],
] as const;

export default function Add() {
  const { meal } = useLocalSearchParams<{ meal?: string }>();
  return (
    <Screen title="เพิ่มอาหาร" back>
      {WAYS.map(([pathname, icon, title, sub]) => (
        <Card key={pathname}>
          <Row
            icon={icon}
            title={title}
            sub={sub}
            right={<T>›</T>}
            onPress={() => router.push({ pathname, params: meal ? { meal } : {} })}
          />
        </Card>
      ))}
    </Screen>
  );
}
