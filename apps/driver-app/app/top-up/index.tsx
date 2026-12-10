/**
 * WF-02a Top-up · set amount. UC-02 · FR-ETMS-02. No V2 PNG — DESIGN.md §4 "Top-up" pattern:
 * big amount, preset chips, payment method row, keypad, amount-labelled CTA.
 * TODO(api): POST /me/topups {amountPesewas, method} with Idempotency-Key = topUpId (generate once per attempt).
 * The account is credited only after the gateway confirms (BACKEND.md §4) — the success screen polls.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney, toPesewas } from '@etms/shared';
import { account, payMethods, topUpPresets } from '../../src/mocks';
import { Button, Chip, Icon, Keypad, s, T, TopBar } from '../../src/ui/components';
import { c } from '../../src/ui/theme';

const MIN = 500;
const MAX = 200000;

export default function TopUpAmount() {
  const [amount, setAmount] = useState('50');
  const [method, setMethod] = useState(payMethods[0]!.id);
  let p = 0;
  try {
    p = amount ? toPesewas(amount) : 0;
  } catch {
    p = 0;
  }
  const error = p > 0 && p < MIN ? `Minimum top-up is ${formatMoney(MIN)}` : p > MAX ? `Maximum top-up is ${formatMoney(MAX)}` : null;
  const ok = p >= MIN && p <= MAX;

  return (
    <SafeAreaView style={[s.screen, { backgroundColor: c[0] }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={[s.pad, { gap: 18, paddingBottom: 8 }]}>
        <TopBar title="Top up" />
        <T muted>Balance {formatMoney(account.balance)}</T>
        <View style={{ alignItems: 'center', paddingVertical: 10 }} accessible accessibilityLabel={`Amount ${formatMoney(p)}`} accessibilityLiveRegion="polite">
          <Text style={{ fontSize: 52, fontWeight: '800', color: c[900], letterSpacing: -1 }}>GH₵ {amount || '0'}</Text>
          {error ? (
            <T color={c.fault.text} bold>
              ✕ {error}
            </T>
          ) : (
            <T muted>New balance {formatMoney(account.balance + p)}</T>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          {topUpPresets.map((v) => (
            <Chip key={v} label={formatMoney(v).replace('.00', '')} selected={p === v} onPress={() => setAmount(String(v / 100))} />
          ))}
        </View>
        <View style={{ gap: 8 }}>
          <Text style={s.label}>Pay with</Text>
          {payMethods.map((m) => {
            const on = m.id === method;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setMethod(m.id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 56,
                  paddingHorizontal: 16,
                  borderRadius: 14,
                  borderWidth: on ? 2 : 1,
                  borderColor: on ? c.blue[500] : c[200],
                  backgroundColor: on ? c.blue[50] : c[0]
                }}
              >
                <Icon name={m.icon} color={on ? c.blue[700] : c[700]} />
                <T bold color={on ? c.blue[700] : c[900]} style={{ flex: 1 }}>
                  {m.label}
                </T>
                {on && <Icon name="check" color={c.blue[700]} />}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Keypad
        bottomLeft="."
        onKey={(k) =>
          setAmount((a) => {
            const next = a === '0' && k !== '.' ? k : a + k;
            return /^\d{0,4}(\.\d{0,2})?$/.test(next) ? next : a;
          })
        }
        onBackspace={() => setAmount((a) => a.slice(0, -1))}
      />
      <View style={{ backgroundColor: c[50], paddingHorizontal: 12, paddingBottom: 12 }}>
        <Button
          label={ok ? `Top up ${formatMoney(p)}` : 'Enter an amount'}
          disabled={!ok}
          onPress={() => router.replace({ pathname: '/top-up/done', params: { amount: String(p) } })}
        />
      </View>
    </SafeAreaView>
  );
}
