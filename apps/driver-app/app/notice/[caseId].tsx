/**
 * A-06 Pay a toll notice (A2 unregistered driver, no account). UC-12 · FR-ETMS-12.
 * Design: designs/v2/Pay a toll notice · A2 unregistered.png — public web route /notice/:caseId.
 * Evidence photo is a stock placeholder (designs/IMAGE-CREDITS.md) until signed image URLs exist.
 * TODO(api): GET /notices/:caseId?plate= (propose) · single-use payment session (ACCESS.md §1) · dispute.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney } from '@etms/shared';
import { notice } from '../../src/mocks';
import { Button, s, T } from '../../src/ui/components';
import { c, surface } from '../../src/ui/theme';

export default function PayNotice() {
  const { caseId = notice.caseId } = useLocalSearchParams<{ caseId: string }>();
  const rows: Array<[string, string]> = [
    ['Plate', `${notice.plate} · ${notice.cls}`],
    ['Crossing', notice.crossing],
    ['Reason', notice.reason],
    ['Toll', formatMoney(notice.toll)],
    ['Admin fee', notice.fee]
  ];
  return (
    <SafeAreaView style={[s.screen, { backgroundColor: c.ink }]} edges={['top']}>
      <View style={[s.pad, { paddingTop: 20, paddingBottom: 22, gap: 6 }]}>
        <Text
          accessibilityRole="link"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))}
          style={{ color: c[200], fontWeight: '700', fontSize: 16 }}
        >
          ‹ E-TMS
        </Text>
        <Text accessibilityRole="header" style={{ color: c[0], fontSize: 30, fontWeight: '800', letterSpacing: -0.5 }}>
          Toll notice {caseId}
        </Text>
        <T color={c[200]}>No account needed · for A2 unregistered drivers</T>
      </View>
      <ScrollView style={{ backgroundColor: c.canvas }} contentContainerStyle={[s.pad, { paddingVertical: 20, gap: 16 }]}>
        <View
          accessibilityRole="alert"
          style={{ flexDirection: 'row', gap: 10, backgroundColor: c.warn.tint, borderColor: c.warn.border, borderWidth: 1, borderRadius: 16, padding: 16 }}
        >
          <Text style={{ color: c.warn.text, fontWeight: '800', fontSize: 17 }}>!</Text>
          <Text style={{ color: c.warn.text, fontSize: 17, flex: 1, lineHeight: 24 }}>
            <Text style={{ fontWeight: '800' }}>Pay by {notice.payBy}</Text> to avoid the case being referred for enforcement.
          </Text>
        </View>
        <View style={[surface, { overflow: 'hidden' }]}>
          <View style={{ height: 190, backgroundColor: c.ink }}>
            <Image
              source={require('../../assets/images/suv-black-street.jpg')}
              resizeMode="cover"
              style={{ width: '100%', height: '100%', opacity: 0.85 }}
              accessibilityLabel={`Lane camera snapshot of the vehicle with plate ${notice.plate}`}
            />
            <View style={{ position: 'absolute', bottom: 18, alignSelf: 'center', borderWidth: 3, borderColor: c.ok.solid, borderRadius: 8, padding: 3 }}>
              <Text style={{ backgroundColor: c[0], paddingHorizontal: 10, paddingVertical: 2, fontWeight: '800', color: c.ink }}>{notice.plate}</Text>
            </View>
          </View>
          <View style={{ padding: 18, gap: 12 }}>
            {rows.map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <T muted size={17}>
                  {k}
                </T>
                <T bold={k !== 'Toll' && k !== 'Admin fee'} size={17} color={c[900]} style={{ flexShrink: 1, textAlign: 'right' }}>
                  {v}
                </T>
              </View>
            ))}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: c[100], paddingTop: 12 }}>
              <T bold size={18} color={c[900]}>
                To pay
              </T>
              <Text style={{ fontSize: 26, fontWeight: '800', color: c[900] }}>{formatMoney(notice.due)}</Text>
            </View>
          </View>
        </View>
        <View style={{ gap: 10, marginTop: 8 }}>
          <Button label={`Pay ${formatMoney(notice.due)} with Mobile Money`} />
          <Button variant="secondary" label="Pay by card" />
          <Button variant="link" label="This wasn't me – dispute the notice" style={{ alignSelf: 'center' }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
