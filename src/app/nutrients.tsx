import { useStore } from '../data/store';
import { IS_MOCK } from '../domain/foods';
import type { NutrientKey } from '../domain/nutrients';
import { C, Card, Cell, fmt, Row, Screen, T } from '../ui/kit';

export default function NutrientDetail() {
  const { plan, total, dayEntries } = useStore();
  if (!plan) return null;
  const cell = (label: string, key: NutrientKey, max: number, unit: string, color?: string) => (
    <Cell label={label} value={total.values[key]} max={max} unit={unit} color={color} partial={total.missing[key] > 0} />
  );
  const partial = Object.values(total.missing).some((n) => n > 0);
  const top = [...dayEntries].sort((a, b) => (b.nutrients.sodium ?? 0) - (a.nutrients.sodium ?? 0)).slice(0, 3);

  return (
    <Screen title="สารอาหารวันนี้" back>
      <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {cell('พลังงาน', 'kcal', plan.kcal, '')}
        {cell('โปรตีน', 'protein', plan.proteinG, 'g', C.protein)}
        {cell('คาร์บ', 'carb', plan.carbG, 'g', C.carb)}
        {cell('ไขมัน', 'fat', plan.fatG, 'g', C.fat)}
        {cell('โซเดียม', 'sodium', plan.sodiumMg, 'mg')}
        {cell('ไขมันอิ่มตัว', 'satFat', plan.satFatG, 'g')}
        {cell('น้ำตาล', 'sugar', plan.sugarG, 'g')}
        {cell('คอเลสเตอรอล', 'cholesterol', plan.cholesterolMg, 'mg')}
        {cell('ใยอาหาร', 'fiber', plan.fiberG, 'g')}
      </Card>
      {partial ? <T size={12} color={C.mute}>* บางรายการไม่มีข้อมูล ยอดจริงอาจสูงกว่านี้</T> : null}
      <Card>
        <T bold>โซเดียมมาจากอะไรมากสุด</T>
        {top.length === 0 ? <T color={C.mute}>ยังไม่มีอาหารที่บันทึกวันนี้</T> : null}
        {top.map((e) => (
          <Row key={e.id} title={e.name} right={<T>{e.nutrients.sodium === null ? 'ไม่มีข้อมูล' : `${fmt(e.nutrients.sodium)} mg`}</T>} />
        ))}
      </Card>
      <T size={12} color={C.mute}>
        {IS_MOCK ? 'ค่าอาหารในเวอร์ชันนี้เป็นค่าจำลองสำหรับสาธิต ห้ามใช้ตัดสินใจเรื่องอาหาร' : 'ค่าอาหารมาจากฐานข้อมูลทางการเมื่อมี นอกนั้นคำนวณจากสูตรหรือเป็นค่าประมาณ'} ขนาดหนึ่งส่วนและทัพพีเป็นค่าประมาณ โซเดียมจริงขึ้นกับการปรุงของแต่ละร้าน
      </T>
      <Card>
        <T bold>แหล่งข้อมูล</T>
        {IS_MOCK ? null : (
          <>
            <T size={12} color={C.mute}>
              Kunchit Judprasong, Prapasri Puwastien, Nipa Rojroongwasinkul, Anadi Nitithamyong, Piyanut Sridonpai, Amnat Somjai. Institute of Nutrition, Mahidol University (2025). Thai Food Composition Database, Online version 3, August 2025, Thailand.
            </T>
            <T size={12} color={C.mute}>สำนักโภชนาการ กรมอนามัย กระทรวงสาธารณสุข: thaifcd.anamai.moph.go.th</T>
          </>
        )}
        <T size={12} color={C.mute}>บาร์โค้ด: Open Food Facts (ODbL)</T>
      </Card>
    </Screen>
  );
}
