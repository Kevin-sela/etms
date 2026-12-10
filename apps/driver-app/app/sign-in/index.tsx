/**
 * A-01 Driver sign in (phone). ACCESS. Design: designs/v2/Driver sign in.png
 * Hero photo: assets/images/toll-booth-lanes.jpg (designs/IMAGE-CREDITS.md).
 * TODO(api): POST /auth/otp {phone: "+233…"} then route to /sign-in/code.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { formatLocalPhone } from '@etms/shared';
import { Button, Logo, s, T } from '../../src/ui/components';
import { c } from '../../src/ui/theme';

export default function SignIn() {
  const [phone, setPhone] = useState('24 123 4521');
  const digits = phone.replace(/\D/g, '');
  const valid = digits.length === 9;
  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: c[0] }} keyboardShouldPersistTaps="handled">
        <ImageBackground
          source={require('../../assets/images/toll-booth-lanes.jpg')}
          resizeMode="cover"
          style={{ height: 340, justifyContent: 'flex-end' }}
          imageStyle={{ opacity: 0.9 }}
          accessibilityLabel="Cars approaching a multi-lane toll plaza"
          accessible
        >
          <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(11,18,32,0.55)' }} />
          <View style={{ padding: 24, gap: 16 }}>
            <Logo />
            <Text accessibilityRole="header" style={{ color: c[0], fontSize: 32, fontWeight: '800', letterSpacing: -0.5, lineHeight: 38 }}>
              Drive through.{'\n'}Pay without stopping.
            </Text>
          </View>
        </ImageBackground>

        <View style={[s.pad, { paddingTop: 28, gap: 18, flex: 1 }]}>
          <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700', color: c[900] }}>
            Sign in
          </Text>
          <View style={{ gap: 8 }}>
            <Text style={s.label} nativeID="phoneLabel">
              Phone number
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={[s.input, { justifyContent: 'center', paddingHorizontal: 14 }]}>
                <T size={18} color={c[900]}>
                  +233
                </T>
              </View>
              <TextInput
                accessibilityLabelledBy="phoneLabel"
                accessibilityLabel="Phone number"
                keyboardType="phone-pad"
                autoComplete="tel"
                value={phone}
                onChangeText={(t) => setPhone(formatLocalPhone(t))}
                placeholder="24 123 4567"
                placeholderTextColor={c[400]}
                style={[s.input, s.inputActive, { flex: 1, fontSize: 20, fontWeight: '600' }]}
              />
            </View>
            <T muted size={15}>
              We'll text you a 6-digit code. No password needed.
            </T>
          </View>
          <Button label="Send code" disabled={!valid} onPress={() => router.push({ pathname: '/sign-in/code', params: { phone: digits } })} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: c[100] }} />
            <T muted>or</T>
            <View style={{ flex: 1, height: 1, backgroundColor: c[100] }} />
          </View>
          <Button variant="secondary" label="Pay a toll notice without an account" onPress={() => router.push('/notice/EX-2026-00931')} />
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingBottom: 24 }}>
            <T muted>New to E-TMS? </T>
            <Button variant="link" label="Create an account" onPress={() => router.push('/sign-up')} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
