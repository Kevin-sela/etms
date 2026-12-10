/**
 * WF-02b Top-up successful. UC-02. Success screen with next step (DESIGN.md §4).
 * TODO(api): poll GET /me/topups/:id until SUCCEEDED / FAILED; show "Waiting for MoMo approval" while PENDING.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney } from '@etms/shared';
import { account } from '../../src/mocks';
import { Button, Card, Icon, s, T } from '../../src/ui/components';
import { c } from '../../src/ui/theme';

export default function TopUpDone() {
  const { amount = '5000' } = useLocalSearchParams<{ amount?: string }>();
  const p = Number.parseInt(amount, 10) || 0;
  return (
    <SafeAreaView style={[s.screen, s.pad, { justifyContent: 'space-between', paddingVertical: 24 }]} edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', gap: 16, marginTop: 48 }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: c.ok.tint,
            borderWidth: 2,
            borderColor: c.ok.border,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Icon name="check" size={48} color={c.ok.text} />
        </View>
        <Text accessibilityRole="header" style={{ fontSize: 30, fontWeight: '800', color: c[900], textAlign: 'center' }}>
          Top-up successful
        </Text>
        <T muted size={17} style={{ textAlign: 'center' }}>
          {formatMoney(p)} was added from MTN MoMo · 4521.
        </T>
        <Card style={{ alignSelf: 'stretch', gap: 12, marginTop: 12 }}>
          {[
            ['New balance', formatMoney(account.balance + p)],
            ['Reference', 'TU-2026-554210'],
            ['Date', '14 Nov 2026, 07:55']
          ].map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T muted>{k}</T>
              <T bold color={c[900]}>
                {v}
              </T>
            </View>
          ))}
        </Card>
        <T muted style={{ textAlign: 'center' }}>
          Your next toll will be paid automatically when your tag is read.
        </T>
      </View>
      <View style={{ gap: 10 }}>
        <Button label="Back to home" onPress={() => router.replace('/')} />
        <Button variant="secondary" label="Turn on auto top-up" onPress={() => router.replace('/account')} />
      </View>
    </SafeAreaView>
  );
}
