/**
 * A-05 Account, vehicles, notifications. UC-15 opt-out · FR-ETMS-15.
 * Design: designs/v2/Account, vehicles, notifications (UC-15 opt-out).png
 * TODO(api): GET /me/account · PATCH /me/notification-prefs (propose) · POST /auth/logout.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VEHICLE_CLASSES, formatMoney, maskPhone } from '@etms/shared';
import { account, vehicles } from '../../src/mocks';
import { Button, Icon, Plate, s, StatusPill, T } from '../../src/ui/components';
import { c, surface } from '../../src/ui/theme';

const PREFS = [
  { id: 'receipts', title: 'Receipts after each crossing', sub: 'SMS and in-app', on: true },
  { id: 'low', title: 'Low-balance alert', sub: `Below ${formatMoney(account.lowBalanceThreshold)}`, on: true },
  { id: 'security', title: 'Security alerts', sub: 'New device sign-in', on: true },
  { id: 'news', title: 'Plaza news', sub: 'Closures and tariff changes', on: false }
];

export default function Account() {
  const [prefs, setPrefs] = useState(PREFS);
  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[s.pad, { paddingVertical: 24, gap: 18 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.blue[100], alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: c.blue[700] }}>{account.initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '800', color: c[900] }}>
              {account.name}
            </Text>
            <T muted>
              {maskPhone(account.phone)} · {account.status}
            </T>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text accessibilityRole="header" style={{ fontSize: 18, fontWeight: '700', color: c[900] }}>
            Vehicles and tags
          </Text>
          <Button variant="link" label="+ Add vehicle" onPress={() => router.push('/sign-up/vehicle')} />
        </View>
        {vehicles.map((v) => (
          <View key={v.plate} style={[surface, { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }]}>
            <Image source={v.photo} resizeMode="cover" style={{ width: 64, height: 64, borderRadius: 12 }} accessibilityLabel={v.model} />
            <View style={{ flex: 1, gap: 4 }}>
              <Plate number={v.plate} size={15} />
              <T bold color={c[900]}>
                {v.model} · {VEHICLE_CLASSES[v.cls].split(' – ')[0]}
              </T>
              <T muted size={14}>
                {v.tag ? `Tag ${v.tag}` : 'Tag pending activation'}
              </T>
            </View>
            {v.active ? <StatusPill tone="ok">Active</StatusPill> : <StatusPill tone="warn">Pending</StatusPill>}
          </View>
        ))}

        <View style={[surface, { paddingHorizontal: 16 }]}>
          {prefs.map((p, i) => (
            <View
              key={p.id}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c[100] }}
            >
              <View style={{ flex: 1 }}>
                <T bold size={17} color={c[900]}>
                  {p.title}
                </T>
                <T muted size={14}>
                  {p.sub}
                </T>
              </View>
              <Switch
                accessibilityLabel={p.title}
                value={p.on}
                onValueChange={(on) => setPrefs((xs) => xs.map((x) => (x.id === p.id ? { ...x, on } : x)))}
                trackColor={{ true: c.blue[500], false: c[400] }}
                thumbColor={c[0]}
              />
            </View>
          ))}
        </View>

        <View style={surface}>
          {[
            ['Payment method', 'MTN MoMo · 4521'],
            ['Auto top-up', 'Off'],
            ['Help and disputes', '']
          ].map(([k, v], i) => (
            <Pressable
              key={k}
              accessibilityRole="button"
              style={{ flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: c[100] }}
            >
              <T size={17} color={c[900]} style={{ flex: 1 }}>
                {k}
              </T>
              <T muted size={16}>
                {v}
              </T>
              <Icon name="chevron-right" color={c[500]} />
            </Pressable>
          ))}
        </View>
        <Button variant="danger" label="Sign out" onPress={() => router.replace('/sign-in')} />
      </ScrollView>
    </SafeAreaView>
  );
}
