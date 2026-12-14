import { Link } from 'expo-router';
import { Fragment } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { t } from '@/i18n';
import {
  sampleAnnouncements,
  sampleChurchName,
  sampleNews,
  sampleNextService,
} from '@/preview/sample';
import { Card, PreviewBanner, ScreenHeader, SectionTitle, styles } from '@/ui/components';
import { colors, radius } from '@/ui/theme';

export default function HomeScreen() {
  const { me, preview } = useAuth();
  const name = me?.member?.preferredName ?? me?.member?.firstName ?? me?.user.displayName ?? '';

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={t('home.welcome', { name })} subtitle={preview ? sampleChurchName : undefined} />
      <ScrollView contentContainerStyle={s.page}>
        {preview ? (
          <>
            <View style={s.hero}>
              <Text style={s.heroLabel}>{t('home.nextService')}</Text>
              <Text style={s.heroTitle}>{sampleNextService.name}</Text>
              <Text style={s.heroText}>{sampleNextService.when}</Text>
              <Text style={s.heroText}>{sampleNextService.location}</Text>
              <Link href="/calendar" style={s.heroButton} accessibilityRole="link">
                {t('home.seeCalendar')}
              </Link>
            </View>

            <SectionTitle>{t('home.announcements')}</SectionTitle>
            <Card>
              {sampleAnnouncements.map((a, i) => (
                <Fragment key={a.id}>
                  {i > 0 ? <View style={styles.divider} /> : null}
                  <Text style={styles.rowTitle}>{a.title}</Text>
                  <Text style={styles.rowMeta}>{a.posted}</Text>
                  <Text style={styles.rowDesc}>{a.summary}</Text>
                </Fragment>
              ))}
              <Link href="/alerts" style={s.more} accessibilityRole="link">
                {t('home.allAnnouncements')}
              </Link>
            </Card>

            <SectionTitle>{t('home.news')}</SectionTitle>
            <Card>
              <Text style={styles.rowTitle}>{sampleNews.title}</Text>
              <Text style={styles.rowMeta}>{sampleNews.date}</Text>
            </Card>
          </>
        ) : (
          <Card>
            <Text style={styles.rowDesc}>{t('home.notYet')}</Text>
          </Card>
        )}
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
  more: { paddingTop: 12, fontSize: 15, fontWeight: '600', color: colors.brand },
});
