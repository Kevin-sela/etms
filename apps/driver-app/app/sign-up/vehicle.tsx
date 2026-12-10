/**
 * WF-01 Register vehicle & tag · step 2. UC-01 · FR-ETMS-01 · HE-13 (inline duplicate-tag check).
 * No V2 PNG in designs/v2 — built from the A-03 pattern + DESIGN.md. Class is picked, never typed (HE-14).
 * TODO(api): GET /tags/:tagNumber/availability (debounced) while typing.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VEHICLE_CLASSES, type VehicleClass } from '@etms/shared';
import { Button, Field, Plate, s, Stepper, StatusText, T, TopBar } from '../../src/ui/components';
import { c } from '../../src/ui/theme';
import { SIGN_UP_STEPS as STEPS } from '../../src/signup';

const TAKEN = '004277815531';

export default function SignUpVehicle() {
  const [plate, setPlate] = useState('GR 4521-22');
  const [model, setModel] = useState('Toyota Corolla');
  const [cls, setCls] = useState<VehicleClass>('CLASS_1');
  const [tag, setTag] = useState('0042 7781 5532');
  const tagDigits = tag.replace(/\D/g, '');
  const tagState: 'empty' | 'short' | 'taken' | 'ok' = !tagDigits ? 'empty' : tagDigits.length < 12 ? 'short' : tagDigits === TAKEN ? 'taken' : 'ok';
  const plateOk = /^[A-Z]{2} \d{1,4}-\d{2}$/.test(plate.trim().toUpperCase());

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={[s.pad, { backgroundColor: c[0], paddingBottom: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: c[200] }]}>
        <TopBar title="Vehicle & tag" right="Step 2 of 3" />
        <Stepper step={2} labels={STEPS} />
      </View>
      <ScrollView contentContainerStyle={[s.pad, { paddingVertical: 24, gap: 20 }]}>
        <Field label="Number plate" hint={plateOk ? undefined : 'Format: GR 4521-22'}>
          <TextInput
            value={plate}
            onChangeText={(t) => setPlate(t.toUpperCase())}
            autoCapitalize="characters"
            style={[s.input, { fontWeight: '700', letterSpacing: 1 }]}
            accessibilityLabel="Number plate"
          />
        </Field>
        {plateOk && <Plate number={plate.trim()} size={22} />}
        <Field label="Make and model">
          <TextInput value={model} onChangeText={setModel} style={s.input} accessibilityLabel="Make and model" />
        </Field>
        <View style={{ gap: 10 }}>
          <Text style={s.label}>Vehicle class</Text>
          <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
            {(Object.keys(VEHICLE_CLASSES) as VehicleClass[]).map((k) => {
              const on = k === cls;
              return (
                <Pressable
                  key={k}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setCls(k)}
                  style={{
                    minHeight: 52,
                    borderRadius: 14,
                    borderWidth: on ? 2 : 1,
                    borderColor: on ? c.blue[500] : c[200],
                    backgroundColor: on ? c.blue[50] : c[0],
                    paddingHorizontal: 16,
                    justifyContent: 'center'
                  }}
                >
                  <T size={16} bold={on} color={on ? c.blue[700] : c[900]}>
                    {VEHICLE_CLASSES[k]}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Field label="RFID tag number" hint="12 digits, printed on the sticker inside your windscreen.">
          <TextInput
            value={tag}
            onChangeText={setTag}
            keyboardType="number-pad"
            style={[s.input, tagState === 'taken' && { borderWidth: 2, borderColor: c.fault.solid }]}
            accessibilityLabel="RFID tag number"
          />
        </Field>
        <View accessibilityLiveRegion="polite">
          {tagState === 'ok' && <StatusText tone="ok">Tag available</StatusText>}
          {tagState === 'taken' && <StatusText tone="fault">This tag is already linked to another vehicle</StatusText>}
          {tagState === 'short' && <StatusText tone="info">Keep typing – {12 - tagDigits.length} digits to go</StatusText>}
        </View>
      </ScrollView>
      <View style={[s.pad, { paddingBottom: 12 }]}>
        <Button
          label="Continue to review"
          disabled={!plateOk || tagState !== 'ok'}
          onPress={() => router.push({ pathname: '/sign-up/review', params: { plate, model, cls, tag } })}
        />
      </View>
    </SafeAreaView>
  );
}
