/**
 * A-03 Create account · step 1 (Account). UC-01 · UC-15 preferences. Design: designs/v2/Create account · step 1.png
 * Phone comes pre-verified from A-02. TODO(api): held in local draft until POST /drivers/register (WF-01b).
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Field, Icon, s, Stepper, T, TopBar } from '../../src/ui/components';
import { c } from '../../src/ui/theme';

import { SIGN_UP_STEPS as STEPS } from '../../src/signup';

const PREFS = [
  { id: 'receipts', label: 'Toll receipts', channel: 'SMS + app', on: true },
  { id: 'low', label: 'Low-balance alerts', channel: 'Push', on: true },
  { id: 'news', label: 'Plaza news & closures', channel: 'Email', on: false }
];

export default function SignUpAccount() {
  const [name, setName] = useState('Ama Owusu');
  const [email, setEmail] = useState('ama.owusu@example.com');
  const [prefs, setPrefs] = useState(PREFS);
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={[s.pad, { backgroundColor: c[0], paddingBottom: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: c[200] }]}>
        <TopBar title="Create account" right="Step 1 of 3" />
        <Stepper step={1} labels={STEPS} />
      </View>
      <ScrollView contentContainerStyle={[s.pad, { paddingVertical: 24, gap: 20 }]}>
        <Field label="Full name">
          <TextInput value={name} onChangeText={setName} autoComplete="name" style={s.input} accessibilityLabel="Full name" />
        </Field>
        <Field label="Phone number">
          <View style={[s.input, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
            <T size={18} muted>
              +233
            </T>
            <T size={18} color={c[900]} style={{ flex: 1 }}>
              24 123 4521
            </T>
            <Text style={{ color: c.ok.text, fontWeight: '700' }}>✓ Verified</Text>
          </View>
        </Field>
        <Field label="Email" optional="optional, for receipts">
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            style={s.input}
            accessibilityLabel="Email, optional"
          />
        </Field>
        <View style={{ borderWidth: 1, borderColor: c[200], borderRadius: 18, padding: 18, paddingTop: 22, gap: 8, backgroundColor: c[0] }}>
          <Text style={[s.label, { position: 'absolute', top: -12, left: 16, backgroundColor: c.canvas, paddingHorizontal: 8 }]}>Send me</Text>
          {prefs.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: p.on }}
              onPress={() => setPrefs((xs) => xs.map((x) => (x.id === p.id ? { ...x, on: !x.on } : x)))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52 }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  borderWidth: 2,
                  borderColor: p.on ? c.blue[500] : c[400],
                  backgroundColor: p.on ? c.blue[500] : c[0],
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {p.on && <Icon name="check" color={c[0]} size={18} />}
              </View>
              <T size={17} color={c[900]} style={{ flex: 1 }}>
                {p.label}
              </T>
              <T muted size={15}>
                {p.channel}
              </T>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[s.pad, { gap: 8, paddingBottom: 12 }]}>
        <Button label="Continue to vehicle" disabled={!name.trim()} onPress={() => router.push('/sign-up/vehicle')} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
          <T muted>Already registered? </T>
          <Button variant="link" label="Sign in" onPress={() => router.replace('/sign-in')} />
        </View>
      </View>
    </SafeAreaView>
  );
}
