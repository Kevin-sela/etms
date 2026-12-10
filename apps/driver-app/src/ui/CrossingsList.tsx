/**
 * A-04 Crossings & receipts history. UC-03, UC-10. Design: designs/v2/Crossings & receipts history.png
 * TODO(api): GET /me/crossings?month=&type= (cursor pagination).
 */
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney } from '@etms/shared';
import { activity, monthSummary } from '../mocks';
import { ActivityRow } from './ActivityRow';
import { Chip, H1, Icon, s, T } from './components';
import { c } from './theme';

export type Filter = 'ALL' | 'TOLLS' | 'TOPUPS';

export function CrossingsList({ title, initial = 'ALL' }: { title: string; initial?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initial);
  const rows = activity.filter((a) => (filter === 'ALL' ? true : filter === 'TOPUPS' ? a.kind === 'TOPUP' : a.kind !== 'TOPUP'));
  const days = [...new Set(rows.map((r) => r.day))];
  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={[s.pad, { backgroundColor: c[0], paddingTop: 16, paddingBottom: 18, gap: 16, borderBottomWidth: 1, borderBottomColor: c[200] }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H1>{title}</H1>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              borderWidth: 1,
              borderColor: c[200],
              borderRadius: 14,
              paddingHorizontal: 16,
              minHeight: 48
            }}
          >
            <T bold color={c[900]}>
              {monthSummary.label}
            </T>
            <Icon name="chevron-down" size={18} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {[
            ['Spent this month', formatMoney(monthSummary.spent)],
            ['Crossings', String(monthSummary.crossings)]
          ].map(([k, v]) => (
            <View key={k} style={{ flex: 1, backgroundColor: c[50], borderWidth: 1, borderColor: c[200], borderRadius: 16, padding: 14 }}>
              <T muted size={14}>
                {k}
              </T>
              <Text style={{ fontSize: 26, fontWeight: '800', color: c[900] }}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Chip label="All" selected={filter === 'ALL'} onPress={() => setFilter('ALL')} />
          <Chip label="Tolls" selected={filter === 'TOLLS'} onPress={() => setFilter('TOLLS')} />
          <Chip label="Top-ups" selected={filter === 'TOPUPS'} onPress={() => setFilter('TOPUPS')} />
        </View>
      </View>
      <ScrollView contentContainerStyle={[s.pad, { paddingVertical: 18, gap: 12 }]}>
        {rows.length === 0 && (
          <T muted style={{ textAlign: 'center', paddingVertical: 32 }}>
            Nothing here for {monthSummary.label}.
          </T>
        )}
        {days.map((d) => (
          <View key={d} style={{ gap: 12 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', letterSpacing: 1.4, color: c[500], marginTop: 6 }}>{d}</Text>
            {rows
              .filter((r) => r.day === d)
              .map((a) => (
                <ActivityRow key={a.id} a={a} />
              ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
