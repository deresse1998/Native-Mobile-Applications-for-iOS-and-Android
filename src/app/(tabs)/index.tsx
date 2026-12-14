import { Link } from 'expo-router';
import { Fragment, useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { Card, PreviewBanner, ScreenHeader, SectionTitle, styles } from '@/ui/components';
import { formatDate, formatWhen } from '@/ui/format';
import { EmptyCard, ErrorCard, Loading } from '@/ui/states';
import { colors, radius } from '@/ui/theme';

export default function HomeScreen() {
  const { me, preview, data } = useAuth();
  const name = me?.member?.preferredName ?? me?.member?.firstName ?? me?.user.displayName ?? '';

  const load = useCallback(async () => {
    if (!data) return null;
    // Each part loads on its own, so one failure does not hide the rest.
    const [churchName, calendar, announcements, news] = await Promise.allSettled([
      data.churchName(),
      data.calendar(14),
      data.announcements(),
      data.news(1),
    ]);
    const value = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : null);
    if ([calendar, announcements, news].every((r) => r.status === 'rejected')) {
      throw (calendar as PromiseRejectedResult).reason;
    }
    return {
      churchName: value(churchName),
      calendar: value(calendar),
      announcements: value(announcements),
      news: value(news),
    };
  }, [data]);

  const { data: home, error, loading, refreshing, refresh, reload } = useLoad(data ? load : null);
  const tz = home?.calendar?.timezone;
  const next = home?.calendar?.items.find((i) => i.kind === 'service') ?? null;
  const announcements = home?.announcements?.slice(0, 2) ?? null;
  const article = home?.news?.articles[0] ?? null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={t('home.welcome', { name })} subtitle={home?.churchName ?? undefined} />
      <ScrollView
        contentContainerStyle={s.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}>
        {loading ? <Loading /> : null}
        {error ? <ErrorCard message={error} onRetry={reload} /> : null}

        {home ? (
          <>
            {next ? (
              <View style={s.hero}>
                <Text style={s.heroLabel}>{t('home.nextService')}</Text>
                <Text style={s.heroTitle}>{next.title}</Text>
                <Text style={s.heroText}>{formatWhen(next.startsAt, tz)}</Text>
                {next.location ? <Text style={s.heroText}>{next.location}</Text> : null}
                <Link href="/calendar" style={s.heroButton} accessibilityRole="link">
                  {t('home.seeCalendar')}
                </Link>
              </View>
            ) : home.calendar ? (
              <EmptyCard>{t('home.noService')}</EmptyCard>
            ) : null}

            <SectionTitle>{t('home.announcements')}</SectionTitle>
            {announcements === null ? (
              <EmptyCard>{t('home.couldNotLoad')}</EmptyCard>
            ) : announcements.length === 0 ? (
              <EmptyCard>{t('alerts.none')}</EmptyCard>
            ) : (
              <Card>
                {announcements.map((a, i) => (
                  <Fragment key={a.id}>
                    {i > 0 ? <View style={styles.divider} /> : null}
                    {a.important ? <Text style={s.important}>{t('alerts.important')}</Text> : null}
                    <Text style={styles.rowTitle}>{a.title}</Text>
                    {a.publishedAt ? (
                      <Text style={styles.rowMeta}>{t('home.posted', { date: formatDate(a.publishedAt, tz) })}</Text>
                    ) : null}
                    <Text style={styles.rowDesc} numberOfLines={3}>
                      {a.summary}
                    </Text>
                  </Fragment>
                ))}
                <Link href="/alerts" style={s.more} accessibilityRole="link">
                  {t('home.allAnnouncements')}
                </Link>
              </Card>
            )}

            {article ? (
              <>
                <SectionTitle>{t('home.news')}</SectionTitle>
                <Card>
                  <Text style={styles.rowTitle}>{article.title}</Text>
                  {article.publishedAt ? (
                    <Text style={styles.rowMeta}>{formatDate(article.publishedAt, tz)}</Text>
                  ) : null}
                  {article.summary ? (
                    <Text style={styles.rowDesc} numberOfLines={3}>
                      {article.summary}
                    </Text>
                  ) : null}
                </Card>
              </>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 16 },
  hero: { backgroundColor: colors.brand, borderRadius: radius.hero, padding: 18, gap: 6 },
  heroLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: '#dce5ff',
  },
  heroTitle: { fontSize: 20, fontWeight: '700', color: colors.onBrand },
  heroText: { fontSize: 15, color: colors.onBrandMuted },
  heroButton: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: colors.surface,
    color: colors.brand,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: '600',
    overflow: 'hidden',
  },
  important: { fontSize: 12, fontWeight: '700', color: colors.danger, textTransform: 'uppercase', marginBottom: 2 },
  more: { paddingTop: 12, fontSize: 15, fontWeight: '600', color: colors.brand },
});
