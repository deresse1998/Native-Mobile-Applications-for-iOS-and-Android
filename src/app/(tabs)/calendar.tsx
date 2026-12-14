import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CalendarItem } from '@/api/types';
import { useAuth } from '@/auth/session';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { PreviewBanner, ScreenHeader } from '@/ui/components';
import { dayOfMonth, formatDay, formatTimeRange, monthShort } from '@/ui/format';
import { EmptyCard, ErrorCard, Loading } from '@/ui/states';
import { colors } from '@/ui/theme';

type Filter = 'all' | 'service' | 'event';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: t('calendar.all') },
  { key: 'service', label: t('calendar.services') },
  { key: 'event', label: t('calendar.events') },
];

export default function CalendarScreen() {
  const { preview, data } = useAuth();
  const load = useCallback(() => data!.calendar(31), [data]);
  const { data: cal, error, loading, refreshing, refresh, reload } = useLoad(data ? load : null);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>(null);
  const items = cal?.items.filter((i) => filter === 'all' || i.kind === filter) ?? [];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={t('tabs.calendar')} subtitle={t('calendar.subtitle')} />
      <ScrollView
        contentContainerStyle={s.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}>
        <View style={s.segment} accessibilityRole="tablist">
          {FILTERS.map((f) => {
            const on = f.key === filter;
            return (
              <Pressable
                key={f.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => setFilter(f.key)}
                style={[s.segBtn, on && s.segOn]}>
                <Text style={[s.segText, { color: on ? colors.ink : colors.muted }]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? <Loading /> : null}
        {error ? <ErrorCard message={error} onRetry={reload} /> : null}
        {cal && items.length === 0 ? <EmptyCard>{t('calendar.none')}</EmptyCard> : null}

        {items.map((item) => (
          <Entry
            key={`${item.kind}-${item.id}`}
            item={item}
            tz={cal?.timezone}
            open={open === item.id}
            onPress={() => setOpen(open === item.id ? null : item.id)}
          />
        ))}
        {cal && items.length > 0 ? <Text style={s.footer}>{t('calendar.footer')}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Entry({ item, tz, open, onPress }: { item: CalendarItem; tz?: string; open: boolean; onPress: () => void }) {
  const kindLabel = item.kind === 'service' ? t('calendar.service') : t('calendar.event');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`${kindLabel}: ${item.title}, ${formatDay(item.startsAt, tz)}, ${formatTimeRange(item.startsAt, item.endsAt, tz)}`}
      style={s.card}>
      <View style={s.badge}>
        <Text style={s.badgeMonth}>{monthShort(item.startsAt, tz)}</Text>
        <Text style={s.badgeDay}>{dayOfMonth(item.startsAt, tz)}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.title}>{item.title}</Text>
        <Text style={s.meta}>
          {formatTimeRange(item.startsAt, item.endsAt, tz)}
          {item.location ? ` · ${item.location}` : ''}
        </Text>
        <Text style={s.tag}>{item.category ?? kindLabel}</Text>
        {open ? (
          <View style={{ marginTop: 8, gap: 6 }}>
            <Text style={s.meta}>{formatDay(item.startsAt, tz)}</Text>
            {item.description ? <Text style={s.desc}>{item.description}</Text> : null}
            {item.registrationRequired ? <Text style={s.desc}>{t('calendar.registration')}</Text> : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12 },
  segment: { flexDirection: 'row', gap: 4, backgroundColor: '#e6eaf3', borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.surface },
  segText: { fontSize: 15, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
  },
  badge: { width: 52, alignItems: 'center', backgroundColor: colors.brandSoft, borderRadius: 10, paddingVertical: 6 },
  badgeMonth: { fontSize: 12, fontWeight: '600', color: colors.brand },
  badgeDay: { fontSize: 20, fontWeight: '700', color: colors.ink },
  title: { fontSize: 16, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 14, color: colors.muted, marginTop: 2 },
  tag: {
    alignSelf: 'flex-start',
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    backgroundColor: colors.background,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  desc: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  footer: { fontSize: 14, color: colors.muted, lineHeight: 20 },
});
