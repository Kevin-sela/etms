/**
 * Driver app building blocks (A1/A2). Touch targets ≥ 44 pt; status = colour + icon + word.
 * Icons: Feather from @expo/vector-icons (same outline family as lucide on web).
 */
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { c, f, r, surface } from './theme';

export type IconName = ComponentProps<typeof Feather>['name'];
export function Icon({ name, size = 20, color = c[700] }: { name: IconName; size?: number; color?: string }) {
  return <Feather name={name} size={size} color={color} accessibilityElementsHidden importantForAccessibility="no" />;
}

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'link';
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const v = btn[variant];
  const fg = disabled ? c[0] : v.fg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: v.bg, borderColor: v.border },
        variant === 'link' && s.btnLink,
        disabled && { backgroundColor: c[400], borderColor: c[400] },
        pressed && !disabled && { opacity: 0.85 },
        style
      ]}
    >
      {icon && <Icon name={icon} color={fg} />}
      <Text style={[s.btnText, { color: fg }, variant === 'link' && { fontSize: 16 }]}>{label}</Text>
    </Pressable>
  );
}
const btn: Record<Variant, { bg: string; fg: string; border: string }> = {
  primary: { bg: c.blue[500], fg: c[0], border: c.blue[500] },
  secondary: { bg: c[0], fg: c[900], border: c.border2 },
  outline: { bg: c[0], fg: c.blue[600], border: c.blue[500] },
  danger: { bg: 'transparent', fg: c.fault.text, border: 'transparent' },
  link: { bg: 'transparent', fg: c.blue[600], border: 'transparent' }
};

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[surface, { padding: 18 }, style]}>{children}</View>;
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[s.h1, style]}>
      {children}
    </Text>
  );
}
export function T({
  children,
  muted,
  bold,
  size = 16,
  color,
  style
}: {
  children: ReactNode;
  muted?: boolean;
  bold?: boolean;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  return <Text style={[{ fontSize: size, color: color ?? (muted ? c[500] : c[700]), fontWeight: bold ? '700' : '400' }, style]}>{children}</Text>;
}

type Tone = 'ok' | 'warn' | 'fault' | 'info' | 'closed';
const GLYPH: Record<Tone, string> = { ok: '✓', warn: '!', fault: '✕', info: 'i', closed: '–' };
export function StatusText({ tone, children, size = 15 }: { tone: Tone; children: ReactNode; size?: number }) {
  return (
    <Text style={{ color: c[tone].text, fontWeight: '700', fontSize: size }}>
      {GLYPH[tone]} {children}
    </Text>
  );
}
export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <View style={[s.pill, { backgroundColor: c[tone].tint, borderColor: c[tone].border }]}>
      <StatusText tone={tone} size={14}>
        {children}
      </StatusText>
    </View>
  );
}

export function Plate({ number, size = 18 }: { number: string; size?: number }) {
  return (
    <View style={s.plate} accessibilityLabel={`Plate ${number}`}>
      <Text style={{ fontSize: size, fontWeight: '800', letterSpacing: 1.2, color: c.ink }}>{number}</Text>
    </View>
  );
}

/** Screen header with back chevron and optional right text ("Step 1 of 3"). */
export function TopBar({ title, right, onBack }: { title?: string; right?: string; onBack?: () => void }) {
  return (
    <View style={s.topbar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={12}
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        style={s.back}
      >
        <Icon name="chevron-left" size={28} color={c[900]} />
      </Pressable>
      {title ? <H1 style={{ flex: 1, fontSize: 28 }}>{title}</H1> : <View style={{ flex: 1 }} />}
      {right && (
        <T muted bold>
          {right}
        </T>
      )}
    </View>
  );
}

/** 3-segment progress for the sign-up flow. */
export function Stepper({ step, labels }: { step: number; labels: string[] }) {
  return (
    <View accessibilityLabel={`Step ${step} of ${labels.length}: ${labels[step - 1]}`} style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {labels.map((l, i) => (
          <View key={l} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < step ? c.blue[500] : c[100] }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {labels.map((l, i) => (
          <T key={l} size={14} bold={i === step - 1} color={i === step - 1 ? c.blue[700] : c[500]}>
            {l}
          </T>
        ))}
      </View>
    </View>
  );
}

export function Field({ label, hint, children, optional }: { label: string; hint?: string; children: ReactNode; optional?: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>
        {label}
        {optional && <Text style={{ color: c[500], fontWeight: '400' }}> ({optional})</Text>}
      </Text>
      {children}
      {hint && (
        <T muted size={14}>
          {hint}
        </T>
      )}
    </View>
  );
}

/** Numeric keypad used for OTP and top-up amount. */
export function Keypad({ onKey, onBackspace, bottomLeft }: { onKey: (k: string) => void; onBackspace: () => void; bottomLeft?: string }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return (
    <View style={s.keypad}>
      {keys.map((k) => (
        <Key key={k} label={k} onPress={() => onKey(k)} />
      ))}
      {bottomLeft ? <Key label={bottomLeft} onPress={() => onKey(bottomLeft)} /> : <View style={[s.key, { backgroundColor: c[50] }]} />}
      <Key label="0" onPress={() => onKey('0')} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete"
        onPress={onBackspace}
        style={({ pressed }) => [s.key, pressed && { backgroundColor: c.blue[50] }]}
      >
        <Icon name="delete" size={26} color={c[900]} />
      </Pressable>
    </View>
  );
}
function Key({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.key, pressed && { backgroundColor: c.blue[50] }]}>
      <Text style={{ fontSize: 28, fontWeight: '500', color: c[900] }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={[s.chip, selected && { backgroundColor: c[900], borderColor: c[900] }]}
    >
      <Text style={{ fontWeight: '700', fontSize: 16, color: selected ? c[0] : c[900] }}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  btn: {
    minHeight: 56,
    borderRadius: r.input,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 18
  },
  btnLink: { minHeight: 44, paddingHorizontal: 0 },
  btnText: { fontSize: 18, fontWeight: '700' },
  h1: { fontSize: 32, color: c[900], ...f.display },
  pill: { borderWidth: 1, borderRadius: r.pill, paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start' },
  plate: { borderWidth: 3, borderColor: c.ink, backgroundColor: c.plate, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'flex-start' },
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
  label: { fontSize: 16, fontWeight: '700', color: c[900] },
  input: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: c[200],
    borderRadius: r.input,
    backgroundColor: c[0],
    paddingHorizontal: 16,
    fontSize: 18,
    color: c[900]
  },
  inputActive: { borderWidth: 2, borderColor: c.blue[500] },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, backgroundColor: c[50], padding: 12 },
  key: {
    width: '31.9%',
    height: 60,
    borderRadius: 12,
    backgroundColor: c[0],
    borderWidth: 1,
    borderColor: c[200],
    alignItems: 'center',
    justifyContent: 'center'
  },
  chip: { minHeight: 44, paddingHorizontal: 20, borderRadius: r.pill, borderWidth: 1, borderColor: c[200], backgroundColor: c[0], justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: c.canvas },
  pad: { paddingHorizontal: 20 }
});

/** Barrier-gate logo mark (gold is for the logo only). */
export function Logo({ size = 48, raised = true }: { size?: number; raised?: boolean }) {
  const u = size / 48;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: 12 * u, backgroundColor: raised ? c.inkRaised : c.ink, alignItems: 'center', justifyContent: 'center' }}
    >
      <View style={{ width: 26 * u, height: 26 * u }}>
        <View style={{ position: 'absolute', left: 2 * u, top: 4 * u, width: 3 * u, height: 20 * u, borderRadius: 2, backgroundColor: c.gold }} />
        <View style={{ position: 'absolute', left: 2 * u, top: 6 * u, width: 22 * u, height: 3 * u, borderRadius: 2, backgroundColor: c.gold }} />
        {[9, 14, 19].map((x) => (
          <View key={x} style={{ position: 'absolute', left: x * u, top: 8 * u, width: 2.2 * u, height: 4 * u, borderRadius: 1, backgroundColor: c.gold }} />
        ))}
      </View>
    </View>
  );
}
