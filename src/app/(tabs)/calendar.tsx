import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AppEvent, CalendarItem } from '@/api/types';
import { can } from '@/auth/can';
import { useAuth } from '@/auth/session';
import { useAction } from '@/data/use-action';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { Button, PreviewBanner, ScreenHeader } from '@/ui/components';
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
  const { preview, data, me } = useAuth();
  const participate = can(me, 'self.participate');
  const load = useCallback(async () => {
    // Registration details come from the member's events; if they fail, the calendar still shows.
    const [calendar, events] = await Promise.all([
      data!.calendar(31),
      participate ? data!.events().catch(() => null) : Promise.resolve(null),
    ]);
    return { ...calendar, events };
  }, [data, participate]);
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
            event={item.kind === 'event' ? (cal?.events?.find((e) => e.id === item.id) ?? null) : null}
            onChanged={reload}
          />
        ))}
        {cal && items.length > 0 ? <Text style={s.footer}>{t('calendar.footer')}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

type EntryProps = {
  item: CalendarItem;
  tz?: string;
  open: boolean;
  onPress: () => void;
  event: AppEvent | null;
  onChanged: () => void;
};

function Entry({ item, tz, open, onPress, event, onChanged }: EntryProps) {
  const kindLabel = item.kind === 'service' ? t('calendar.service') : t('calendar.event');
  return (
    <View style={s.card}>
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`${kindLabel}: ${item.title}, ${formatDay(item.startsAt, tz)}, ${formatTimeRange(item.startsAt, item.endsAt, tz)}`}
      style={s.row}>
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
            {item.registrationRequired && !event ? <Text style={s.desc}>{t('calendar.registration')}</Text> : null}
          </View>
        ) : null}
      </View>
    </Pressable>
    {open && event?.registrationRequired ? <Registration event={event} onChanged={onChanged} /> : null}
    </View>
  );
}

/** Register, join the waiting list or cancel, with the same rules as the member portal. */
function Registration({ event, onChanged }: { event: AppEvent; onChanged: () => void }) {
  const { data } = useAuth();
  const { busy, run, errorFor } = useAction();
  const [party, setParty] = useState(1);
  const mine = event.myRegistration;
  const full = event.seatsLeft !== null && event.seatsLeft < party;

  async function register() {
    if (await run('register', () => data!.register(event.id, party))) onChanged();
  }
  function cancel() {
    if (!mine) return;
    Alert.alert(t('events.cancel'), t('events.cancelConfirm', { title: event.title }), [
      { text: t('events.keep'), style: 'cancel' },
      {
        text: t('events.cancel'),
        style: 'destructive',
        onPress: async () => {
          if (await run('cancel', () => data!.cancelRegistration(mine.id))) onChanged();
        },
      },
    ]);
  }

  const message = errorFor('register') ?? errorFor('cancel');
  return (
    <View style={s.reg}>
      {mine ? (
        <>
          <Text style={s.regStatus} accessibilityRole="text">
            {mine.status === 'REGISTERED'
              ? t('events.registered', { count: mine.partySize, people: mine.partySize === 1 ? t('events.person') : t('events.people') })
              : mine.waitPosition
                ? t('events.waitlisted', { position: mine.waitPosition })
                : t('events.waitlistedNoPos')}
          </Text>
          <Button label={t('events.cancel')} onPress={cancel} variant="danger" busy={busy === 'cancel'} />
        </>
      ) : event.closedReason ? (
        <Text style={s.desc}>{event.closedReason}</Text>
      ) : (
        <>
          {event.seatsLeft !== null ? (
            <Text style={s.meta}>{event.seatsLeft > 0 ? t('events.seatsLeft', { count: event.seatsLeft }) : t('events.full')}</Text>
          ) : null}
          {event.maxPartySize > 1 ? (
            <View style={s.stepper}>
              <Text style={s.desc}>{t('events.party')}</Text>
              <View style={s.stepperBtns}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('events.fewer')}
                  disabled={party <= 1}
                  onPress={() => setParty(party - 1)}
                  style={[s.stepBtn, party <= 1 && { opacity: 0.4 }]}>
                  <Text style={s.stepText}>−</Text>
                </Pressable>
                <Text style={s.stepValue} accessibilityLabel={`${t('events.party')}: ${party}`}>
                  {party}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('events.more')}
                  disabled={party >= event.maxPartySize}
                  onPress={() => setParty(party + 1)}
                  style={[s.stepBtn, party >= event.maxPartySize && { opacity: 0.4 }]}>
                  <Text style={s.stepText}>+</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
          <Button
            label={full && event.waitlistEnabled ? t('events.joinWaitlist') : t('events.register')}
            onPress={register}
            busy={busy === 'register'}
            disabled={full && !event.waitlistEnabled}
          />
        </>
      )}
      {message ? (
        <Text style={s.error} accessibilityRole="alert">
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12 },
  segment: { flexDirection: 'row', gap: 4, backgroundColor: '#e6eaf3', borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.surface },
  segText: { fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  reg: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line, gap: 10 },
  regStatus: { fontSize: 15, fontWeight: '600', color: colors.ink },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepperBtns: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 22, color: colors.ink },
  stepValue: { fontSize: 17, fontWeight: '600', color: colors.ink, minWidth: 24, textAlign: 'center' },
  error: { fontSize: 14, color: colors.danger, lineHeight: 20 },
  card: {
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
