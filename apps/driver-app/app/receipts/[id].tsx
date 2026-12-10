/**
 * WF-03 Digital receipt. UC-10 · FR-ETMS-10 · HE-20 (report a problem).
 * No V2 PNG in designs/v2 — receipt card pattern from DESIGN.md.
 * TODO(api): GET /me/receipts/:id · GET /me/receipts/:id.pdf · POST /me/receipts/:id/disputes.
 */
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney } from '@etms/shared';
import { receipt } from '../../src/mocks';
import { Button, Plate, s, StatusPill, T, TopBar } from '../../src/ui/components';
import { c, surface } from '../../src/ui/theme';

export default function Receipt() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const r = receipt(id);
  const rows: Array<[string, string]> = [
    ['Plaza · lane', `${r.plaza} · ${r.lane}`],
    ['Date and time', r.when],
    ['Vehicle class', r.cls],
    ['Paid with', r.method],
    ['Tag', r.tag],
    ['Balance after', formatMoney(r.balanceAfter)]
  ];
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={[s.pad, { gap: 18, paddingBottom: 24 }]}>
        <TopBar title="Receipt" />
        <View style={[surface, { overflow: 'hidden' }]}>
          <View style={{ backgroundColor: c.ink, padding: 22, gap: 8 }}>
            <T size={14} color={c[200]}>
              Toll paid
            </T>
            <Text style={{ fontSize: 44, fontWeight: '800', color: c[0] }}>{formatMoney(r.amount)}</Text>
            {r.disputed ? <StatusPill tone="warn">In review</StatusPill> : <StatusPill tone="ok">Paid</StatusPill>}
          </View>
          <View style={{ padding: 18, gap: 14 }}>
            <Plate number={r.plate} />
            {rows.map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <T muted>{k}</T>
                <T bold color={c[900]} style={{ flexShrink: 1, textAlign: 'right' }}>
                  {v}
                </T>
              </View>
            ))}
            <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: c[200], paddingTop: 12 }}>
              <T muted size={14}>
                Receipt {r.number}
              </T>
            </View>
          </View>
        </View>
        <Button variant="secondary" icon="download" label="Download PDF" />
        <Button variant="secondary" icon="share-2" label="Share receipt" />
        <Button
          variant="link"
          label={r.disputed ? 'Dispute in review – we will text you' : 'Report a problem with this charge'}
          disabled={r.disputed}
          style={{ alignSelf: 'center' }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
