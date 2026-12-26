// Shared building blocks, styled after mock/screens.css.
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

export const C = {
  blue: '#63b4dc',
  deep: '#2b7fab',
  soft: '#e7f4fb',
  bg: '#f4f6fa',
  ink: '#1c2533',
  mute: '#7b8598',
  line: '#e5e9f0',
  protein: '#e86a7a',
  carb: '#f0a04b',
  fat: '#7a8ef0',
  good: '#3a9d6e',
  warn: '#d9822b',
} as const;

export const fmt = (n: number): string => Math.round(n).toLocaleString('en-US');

export function T({ children, size = 14, color = C.ink, bold, center }: {
  children: ReactNode;
  size?: number;
  color?: string;
  bold?: boolean;
  center?: boolean;
}) {
  return (
    <Text style={{ fontSize: size, color, fontWeight: bold ? '700' : '400', textAlign: center ? 'center' : undefined }}>
      {children}
    </Text>
  );
}

export function Screen({ title, back, right, children, footer }: {
  title: string;
  back?: boolean;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <View style={s.header}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="ย้อนกลับ"
            style={s.round}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <T size={20}>‹</T>
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <T size={20} bold>{title}</T>
        </View>
        {right}
      </View>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Row({ title, sub, right, icon, onPress }: {
  title: string;
  sub?: string;
  right?: ReactNode;
  icon?: string;
  onPress?: () => void;
}) {
  const content = (
    <>
      {icon ? (
        <View style={s.icon}>
          <T size={16}>{icon}</T>
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T bold>{title}</T>
        {sub ? <T size={12} color={C.mute}>{sub}</T> : null}
      </View>
      {right}
    </>
  );
  // A disabled wrapper would also disable buttons placed in `right`, so plain rows are a View.
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.row}>
      {content}
    </Pressable>
  ) : (
    <View style={s.row}>{content}</View>
  );
}

export function Button({ label, onPress, disabled, plain }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  plain?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, plain && s.plain, (disabled || pressed) && { opacity: 0.5 }]}>
      <T bold color={plain ? C.deep : '#fff'}>{label}</T>
    </Pressable>
  );
}

export function Chips<V extends string>({ options, value, onChange }: {
  options: readonly (readonly [V, string])[];
  value: V | null;
  onChange: (value: V) => void;
}) {
  return (
    <View style={s.chips}>
      {options.map(([key, label]) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityState={{ selected: key === value }}
          onPress={() => onChange(key)}
          style={[s.chip, key === value && s.chipOn]}>
          <T color={key === value ? '#fff' : C.ink}>{label}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 4, flex: 1 }}>
      <T size={12} color={C.mute}>{label}</T>
      <TextInput accessibilityLabel={label} placeholderTextColor={C.mute} style={[s.input, props.multiline && s.multi]} {...props} />
    </View>
  );
}

export function Bar({ value, max, color = C.blue }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <View style={s.track}>
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 4 }} />
    </View>
  );
}

export function Cell({ label, value, max, unit, color, partial }: {
  label: string;
  value: number;
  max?: number;
  unit: string;
  color?: string;
  partial?: boolean;
}) {
  return (
    <View style={s.cell}>
      <T size={12} color={C.mute}>{label}</T>
      <T bold>
        {fmt(value)}
        {max === undefined ? '' : `/${fmt(max)}`} {unit}
        {partial ? '*' : ''}
      </T>
      {max === undefined ? null : <Bar value={value} max={max} color={color} />}
    </View>
  );
}

export function Ring({ value, max, label, caption }: { value: number; max: number; label: string; caption: string }) {
  const size = 150;
  const r = 65;
  const length = 2 * Math.PI * r;
  const done = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.line} strokeWidth={12} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={value > max ? C.warn : C.blue}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${length * done} ${length}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <T size={30} bold>{label}</T>
      <T size={12} color={C.mute}>{caption}</T>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  footer: { padding: 16, gap: 8 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, gap: 8, boxShadow: '0 4px 14px rgba(28,37,51,0.05)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingVertical: 4 },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  button: { backgroundColor: C.blue, borderRadius: 16, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  plain: { backgroundColor: C.soft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 22, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  chipOn: { backgroundColor: C.deep, borderColor: C.deep },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, minHeight: 46, fontSize: 16, color: C.ink, minWidth: 0 },
  multi: { minHeight: 110, paddingVertical: 10, textAlignVertical: 'top' },
  track: { height: 6, backgroundColor: C.line, borderRadius: 4, overflow: 'hidden' },
  cell: { flexBasis: '30%', flexGrow: 1, gap: 3 },
});
