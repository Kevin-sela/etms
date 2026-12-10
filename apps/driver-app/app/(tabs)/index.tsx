/**
 * WF-02 Account home & top-up. UC-02, UC-15 · FR-ETMS-02/15.
 * No V2 PNG in designs/v2 — layout from DESIGN.md §4 (balance card → alert banner → action card → recent activity).
 * TODO(api): GET /me/account · GET /me/crossings?cursor= (first 3).
 */
import { router } from 'expo-router';
import { Image, ImageBackground, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney } from '@etms/shared';
import { account, activity, plazaStatus, vehicles } from '../../src/mocks';
import { ActivityRow } from '../../src/ui/ActivityRow';
import { Button, Card, Icon, Plate, s, StatusText, T } from '../../src/ui/components';
import { c, surface } from '../../src/ui/theme';

export default function Home() {
  const low = account.balance < account.lowBalanceThreshold;
  const active = vehicles.find((v) => v.active);
  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={[s.pad, { paddingVertical: 20, gap: 16 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T muted size={17}>
            Good morning, <Text style={{ color: c[900], fontWeight: '700' }}>{account.first}</Text>
          </T>
          <Icon name="bell" size={24} color={c[700]} />
        </View>

        <ImageBackground
          source={require('../../assets/images/highway-night.jpg')}
          resizeMode="cover"
          style={{ backgroundColor: c.ink, borderRadius: 22, padding: 22, gap: 6, overflow: 'hidden' }}
          imageStyle={{ opacity: 0.45 }}
          accessible
          accessibilityLabel={`Balance ${formatMoney(account.balance)}`}
        >
          <T size={15} color={c[200]}>
            Prepaid balance
          </T>
          <Text style={{ color: c[0], fontSize: 44, fontWeight: '800', letterSpacing: -1 }}>{formatMoney(account.balance)}</Text>
          <T size={14} color={c[400]}>
            {account.number} · updated 07:55
          </T>
          <Button label="Top up" icon="plus" onPress={() => router.push('/top-up')} style={{ marginTop: 14 }} />
        </ImageBackground>

        {low && (
          <View
            accessibilityRole="alert"
            style={{ flexDirection: 'row', gap: 10, backgroundColor: c.warn.tint, borderColor: c.warn.border, borderWidth: 1, borderRadius: 16, padding: 16 }}
          >
            <Text style={{ color: c.warn.text, fontWeight: '800', fontSize: 16 }}>!</Text>
            <T color={c.warn.text} style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700' }}>Low balance.</Text> Top up before your next crossing so the toll is paid automatically.
            </T>
          </View>
        )}

        {active && (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Plate number={active.plate} />
            <View style={{ flex: 1 }}>
              <T bold color={c[900]}>
                {active.model}
              </T>
              <T muted size={14}>
                Tag {active.tag}
              </T>
            </View>
            <StatusText tone="ok">Active</StatusText>
          </Card>
        )}

        <View style={[surface, { overflow: 'hidden' }]} accessible accessibilityLabel={`${plazaStatus.name}: ${plazaStatus.summary}`}>
          <Image source={require('../../assets/images/aerial-toll-gate.jpg')} resizeMode="cover" style={{ width: '100%', height: 130 }} />
          <View style={{ padding: 16, gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T bold size={17} color={c[900]}>
                {plazaStatus.name}
              </T>
              <StatusText tone="ok" size={14}>
                Open
              </StatusText>
            </View>
            <T muted size={14}>
              {plazaStatus.summary}
            </T>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: c[900] }}>
            Recent activity
          </Text>
          <Button variant="link" label="See all" onPress={() => router.push('/crossings')} />
        </View>
        {activity.slice(0, 3).map((a) => (
          <ActivityRow key={a.id} a={a} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
