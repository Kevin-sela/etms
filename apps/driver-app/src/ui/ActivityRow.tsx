/** One crossing / top-up row (A-04 Crossings, WF-02 Home recent activity). Tapping a toll opens its receipt (WF-03). */
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { formatMoney } from '@etms/shared';
import type { Activity } from '../mocks';
import { StatusText, T } from './components';
import { c, surface } from './theme';

export function ActivityRow({ a }: { a: Activity }) {
  const badge =
    a.kind === 'TOPUP'
      ? { glyph: '+', bg: c.ok.tint, fg: c.ok.text }
      : a.kind === 'DISPUTE'
        ? { glyph: '!', bg: c.warn.tint, fg: c.warn.text }
        : { glyph: 'T', bg: c[50], fg: c[700] };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${a.title}, ${a.meta}, ${formatMoney(a.amount, { sign: true })}`}
      onPress={() => (a.kind === 'TOPUP' ? undefined : router.push(`/receipts/${a.id}`))}
      style={({ pressed }) => [surface, { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: badge.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: badge.fg }}>{badge.glyph}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T bold size={17} color={c[900]}>
          {a.title}
        </T>
        <T muted size={14}>
          {a.meta}
        </T>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <T bold size={17} color={a.amount > 0 ? c.ok.text : c[900]}>
          {formatMoney(a.amount, { sign: true })}
        </T>
        {a.kind === 'TOPUP' ? (
          <T bold size={14} color={c.ok.text}>
            Top-up
          </T>
        ) : a.kind === 'DISPUTE' ? (
          <StatusText tone="warn" size={14}>
            In review
          </StatusText>
        ) : (
          <StatusText tone="ok" size={14}>
            Paid
          </StatusText>
        )}
      </View>
    </Pressable>
  );
}
