/**
 * WF-01b Review & create account · step 3. UC-01 · FR-ETMS-01.
 * No V2 PNG — built from the A-03 pattern. TODO(api): POST /drivers/register (OTP-verified session).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VEHICLE_CLASSES, type VehicleClass } from '@etms/shared';
import { Button, Card, Plate, s, Stepper, T, TopBar } from '../../src/ui/components';
import { c } from '../../src/ui/theme';
import { SIGN_UP_STEPS as STEPS } from '../../src/signup';

export default function SignUpReview() {
  const p = useLocalSearchParams<{ plate?: string; model?: string; cls?: VehicleClass; tag?: string }>();
  const rows: Array<[string, string]> = [
    ['Name', 'Ama Owusu'],
    ['Phone', '+233 24 ••• 4521 · verified'],
    ['Email', 'ama.owusu@example.com'],
    ['Vehicle', p.model ?? 'Toyota Corolla'],
    ['Class', VEHICLE_CLASSES[p.cls ?? 'CLASS_1']],
    ['RFID tag', p.tag ?? '0042 7781 5532'],
    ['Messages', 'Toll receipts, low-balance alerts']
  ];
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={[s.pad, { backgroundColor: c[0], paddingBottom: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: c[200] }]}>
        <TopBar title="Review" right="Step 3 of 3" />
        <Stepper step={3} labels={STEPS} />
      </View>
      <ScrollView contentContainerStyle={[s.pad, { paddingVertical: 24, gap: 18 }]}>
        <Plate number={p.plate ?? 'GR 4521-22'} size={26} />
        <Card style={{ gap: 14 }}>
          {rows.map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16 }}>
              <T muted>{k}</T>
              <T bold color={c[900]} style={{ flexShrink: 1, textAlign: 'right' }}>
                {v}
              </T>
            </View>
          ))}
        </Card>
        <View style={{ backgroundColor: c.info.tint, borderRadius: 14, padding: 16 }}>
          <T color={c.info.text}>i Your tag works at every lane as soon as you top up. Tolls are taken from your prepaid balance.</T>
        </View>
      </ScrollView>
      <View style={[s.pad, { gap: 8, paddingBottom: 12 }]}>
        <Button label="Create account" onPress={() => router.replace('/')} />
        <Button variant="link" label="Edit vehicle" onPress={() => router.back()} style={{ alignSelf: 'center' }} />
      </View>
    </SafeAreaView>
  );
}
