/**
 * A-02 Verify phone code (OTP). ACCESS: 6 digits, 5 min, 5 tries. Design: designs/v2/Verify phone code.png
 * TODO(api): POST /auth/otp/verify {phone, code}; resend → POST /auth/otp. New number → /sign-up, else → /.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { maskPhone } from '@etms/shared';
import { Button, H1, Keypad, s, T, TopBar } from '../../src/ui/components';
import { c } from '../../src/ui/theme';

const LEN = 6;

export default function Otp() {
  const { phone = '241234521' } = useLocalSearchParams<{ phone?: string }>();
  const [code, setCode] = useState('4821');
  const [left, setLeft] = useState(42);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const remaining = LEN - code.length;

  return (
    <SafeAreaView style={[s.screen, { backgroundColor: c[0] }]} edges={['top', 'bottom']}>
      <View style={[s.pad, { gap: 16, flex: 1, paddingTop: 12 }]}>
        <TopBar />
        <H1>Enter the code</H1>
        <Text style={{ fontSize: 17, color: c[500], lineHeight: 24 }}>
          Sent by SMS to <Text style={{ fontWeight: '700', color: c[900] }}>{maskPhone(`0${phone}`)}</Text>.{' '}
          <Text accessibilityRole="link" style={{ color: c.blue[600], fontWeight: '700' }} onPress={() => router.back()}>
            Change number
          </Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }} accessible accessibilityLabel={`Code, ${code.length} of ${LEN} digits entered`}>
          {Array.from({ length: LEN }, (_, i) => {
            const active = i === code.length;
            return (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 64,
                  borderRadius: 14,
                  borderWidth: active ? 2 : 1,
                  borderColor: active ? c.blue[500] : c[200],
                  backgroundColor: code[i] ? c[25] : c[0],
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Text style={{ fontSize: 28, fontWeight: '700', color: c[900] }}>{code[i] ?? ''}</Text>
              </View>
            );
          })}
        </View>
        <T muted bold>
          {remaining > 0 ? `${remaining} digit${remaining === 1 ? '' : 's'} to go` : 'Code complete'}
        </T>
        {left > 0 ? (
          <T muted>
            Resend code in <Text style={{ fontWeight: '700', color: c[900] }}>0:{String(left).padStart(2, '0')}</Text>
          </T>
        ) : (
          <Button variant="link" label="Resend code" onPress={() => setLeft(60)} style={{ alignSelf: 'flex-start' }} />
        )}
      </View>
      <Keypad onKey={(k) => setCode((x) => (x.length < LEN ? x + k : x))} onBackspace={() => setCode((x) => x.slice(0, -1))} />
      <View style={{ backgroundColor: c[50], paddingHorizontal: 12, paddingBottom: 12 }}>
        <Button label="Verify and continue" disabled={code.length !== LEN} onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}
