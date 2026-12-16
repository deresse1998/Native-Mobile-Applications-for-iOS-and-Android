import * as WebBrowser from 'expo-web-browser';
import { useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/auth/session';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { Button, Card, Note, PreviewBanner, SectionTitle, styles } from '@/ui/components';
import { formatDate } from '@/ui/format';
import { EmptyCard, ErrorCard, Loading } from '@/ui/states';
import { colors, radius } from '@/ui/theme';

// Giving history, as on Portal → My Giving. Gifts are made on the church website's existing
// secure giving page, opened in the phone's browser: the app never handles payments.

const day = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? formatDate(`${d}T12:00:00Z`, 'UTC') : d);

export default function GivingScreen() {
  const { preview, data } = useAuth();
  const load = useCallback(() => data!.giving(), [data]);
  const { data: giving, error, loading, refreshing, refresh, reload } = useLoad(data ? load : null);

  async function give() {
    if (giving?.giveUrl) await WebBrowser.openBrowserAsync(giving.giveUrl);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScrollView
        contentContainerStyle={s.page}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}>
        {loading ? <Loading /> : null}
        {error ? <ErrorCard message={error} onRetry={reload} /> : null}

        {giving ? (
          <>
            <View style={s.hero} accessible accessibilityLabel={`${t('giving.total', { year: giving.year })}: ${giving.totalThisYear}`}>
              <Text style={s.heroLabel}>{t('giving.total', { year: giving.year })}</Text>
              <Text style={s.heroAmount}>{giving.totalThisYear}</Text>
            </View>

            {giving.giveUrl ? (
              <>
                <Button label={t('giving.give')} onPress={give} />
                <Note>{t('giving.giveHint')}</Note>
              </>
            ) : (
              <Note>{t('giving.giveOff')}</Note>
            )}

            <SectionTitle>{t('giving.gifts')}</SectionTitle>
            {giving.gifts.length === 0 ? <EmptyCard>{t('giving.noGifts')}</EmptyCard> : null}
            {giving.gifts.length > 0 ? (
              <Card>
                {giving.gifts.map((g, i) => (
                  <View key={g.id} style={[s.gift, i > 0 && s.border]}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.rowTitle}>{g.fund}</Text>
                      <Text style={styles.rowMeta}>{day(g.receivedOn)}</Text>
                      {g.receiptNumbers.map((r) => (
                        <Text key={r} style={styles.rowMeta}>
                          {t('giving.receipt', { number: r })}
                        </Text>
                      ))}
                      {g.refunded ? <Text style={styles.rowMeta}>{t('giving.refunded', { amount: g.refunded })}</Text> : null}
                    </View>
                    <Text style={s.amount}>{g.amount}</Text>
                  </View>
                ))}
              </Card>
            ) : null}

            {giving.statements.length > 0 ? (
              <>
                <SectionTitle>{t('giving.statements')}</SectionTitle>
                <Card>
                  {giving.statements.map((st, i) => (
                    <View key={st.id} style={[s.gift, i > 0 && s.border]}>
                      <Text style={[styles.rowTitle, { flex: 1 }]}>
                        {st.year} · {st.donorName}
                      </Text>
                      <Text style={s.amount}>{st.total}</Text>
                    </View>
                  ))}
                </Card>
                <Note>{t('giving.statementHint')}</Note>
              </>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12, paddingBottom: 40 },
  hero: { backgroundColor: colors.brand, borderRadius: radius.hero, padding: 18, gap: 4 },
  heroLabel: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', color: '#dce5ff' },
  heroAmount: { fontSize: 30, fontWeight: '700', color: colors.onBrand },
  gift: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 10 },
  border: { borderTopWidth: 1, borderTopColor: colors.line },
  amount: { fontSize: 16, fontWeight: '600', color: colors.ink },
});
