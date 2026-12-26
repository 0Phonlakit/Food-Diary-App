import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import type { Food } from '../domain/foods';
import { productToFood, type OffProduct } from '../domain/insights';
import { fetchWithTimeout } from '../ui/actions';
import { Button, C, Card, Field, Screen, T } from '../ui/kit';
import { Portion } from '../ui/portion';

async function lookup(code: string): Promise<Food> {
  const res = await fetchWithTimeout(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,serving_quantity,nutriments`,
    10_000,
  );
  if (res.status !== 404 && !res.ok) throw new Error(`Open Food Facts ตอบ ${res.status}`);
  const body = (await res.json()) as { product?: OffProduct };
  const food = body.product ? productToFood(code, body.product) : null;
  if (!food) throw new Error('ไม่พบสินค้าหรือไม่มีข้อมูลโภชนาการ ใช้ "ค้นหา" แทนได้');
  return food;
}

export default function Barcode() {
  const [permission, requestPermission] = useCameraPermissions();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [food, setFood] = useState<Food | null>(null);

  const search = async (value: string) => {
    if (busy) return;
    setCode(value);
    setBusy(true);
    setError(null);
    try {
      setFood(await lookup(value));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  if (food) return <Portion food={food} note="ข้อมูลจาก Open Food Facts (ODbL) ตรวจสอบกับฉลากสินค้าอีกครั้ง" />;

  return (
    <Screen title="สแกนบาร์โค้ด" back>
      {permission?.granted ? (
        <CameraView
          style={{ height: 220, borderRadius: 18, overflow: 'hidden' }}
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={error ? undefined : ({ data }) => void search(data)}
        />
      ) : (
        <Button label="เปิดกล้องสแกน" onPress={() => void requestPermission()} />
      )}
      <Card>
        <Field label="หรือพิมพ์เลขบาร์โค้ด" value={code} onChangeText={setCode} keyboardType="number-pad" />
        <Button label="ค้นหาสินค้า" disabled={busy || !/^\d{8,14}$/.test(code)} onPress={() => void search(code)} />
      </Card>
      {busy ? <ActivityIndicator color={C.blue} /> : null}
      {error ? (
        <>
          <T color={C.warn}>{error}</T>
          <Button plain label="สแกนใหม่" onPress={() => setError(null)} />
        </>
      ) : null}
    </Screen>
  );
}
