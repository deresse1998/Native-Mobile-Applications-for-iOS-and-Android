import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { PreviewBanner, ScreenHeader, SectionTitle } from '@/ui/components';
import { formatDate } from '@/ui/format';
import { EmptyCard, ErrorCard, Loading } from '@/ui/states';
import { colors } from '@/ui/theme';

type Row = { id: string; title: string; meta: string; summary: string; body: string; important: boolean };

export default function AlertsScreen() {
  const { preview, data } = useAuth();
  const load = useCallback(async () => {
    const [announcements, news] = await Promise.all([data!.announcements(), data!.news(1)]);
    return { announcements, news: news.articles };
  }, [data]);
  const { data: feed, error, loading, refreshing, refresh, reload } = useLoad(data ? load : null);
  const [open, setOpen] = useState<string | null>(null);

  const ann: Row[] =
    feed?.announcements.map((a) => ({
      id: `a-${a.id}`,
      title: a.title,
      meta: [a.ministryName, a.publishedAt ? formatDate(a.publishedAt) : null].filter(Boolean).join(' · '),
      summary: a.summary,
      body: a.body,
      important: a.important,
    })) ?? [];
  const news: Row[] =
    feed?.news.map((n) => ({
      id: `n-${n.id}`,
      title: n.title,
      meta: [n.author, n.publishedAt ? formatDate(n.publishedAt) : null].filter(Boolean).join(' · '),
      summary: n.summary,
      body: n.body,
      important: false,
    })) ?? [];

  const list = (rows: Row[]) =>
    rows.map((r) => (
      <Pressable
        key={r.id}
        onPress={() => setOpen(open === r.id ? null : r.id)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open === r.id }}
        style={s.item}>
        {r.important ? <Text style={s.important}>{t('alerts.important')}</Text> : null}
        <Text style={s.title}>{r.title}</Text>
        {r.meta ? <Text style={s.meta}>{r.meta}</Text> : null}
        <Text style={s.body} numberOfLines={open === r.id ? undefined : 3}>
          {open === r.id ? r.body || r.summary : r.summary}
        </Text>
        <Text style={s.more}>{open === r.id ? t('alerts.less') : t('alerts.more')}</Text>
      </Pressable>
    ));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={t('tabs.alerts')} subtitle={t('alerts.subtitle')} />
      <ScrollView
        contentContainerStyle={s.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}>
        <View style={s.note}>
          <Text style={s.noteText}>{t('alerts.pushLater')}</Text>
        </View>
        {loading ? <Loading /> : null}
        {error ? <ErrorCard message={error} onRetry={reload} /> : null}
        {feed ? (
          <>
            <SectionTitle>{t('home.announcements')}</SectionTitle>
            {ann.length ? list(ann) : <EmptyCard>{t('alerts.none')}</EmptyCard>}
            <SectionTitle>{t('home.news')}</SectionTitle>
            {news.length ? list(news) : <EmptyCard>{t('alerts.noNews')}</EmptyCard>}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12 },
  note: { backgroundColor: colors.brandSoft, borderRadius: 12, padding: 14 },
  noteText: { fontSize: 14, color: colors.ink, lineHeight: 20 },
  item: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14 },
  important: { fontSize: 12, fontWeight: '700', color: colors.danger, textTransform: 'uppercase', marginBottom: 2 },
  title: { fontSize: 16, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  body: { fontSize: 15, color: colors.ink, lineHeight: 21, marginTop: 6 },
  more: { fontSize: 14, fontWeight: '600', color: colors.brand, marginTop: 8 },
});
