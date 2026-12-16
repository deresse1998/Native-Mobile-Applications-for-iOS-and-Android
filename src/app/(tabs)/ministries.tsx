import { useCallback } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Ministry } from '@/api/types';
import { can } from '@/auth/can';
import { useAuth } from '@/auth/session';
import { useAction } from '@/data/use-action';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { Button, Card, PreviewBanner, ScreenHeader, SectionTitle, styles } from '@/ui/components';
import { EmptyCard, ErrorCard, Loading } from '@/ui/states';
import { colors } from '@/ui/theme';

export default function MinistriesScreen() {
  const { preview, data, me } = useAuth();
  const allowed = can(me, 'self.participate');
  const load = useCallback(() => data!.ministries(), [data]);
  const { data: list, error, loading, refreshing, refresh, reload } = useLoad(data && allowed ? load : null);
  const { busy, run, errorFor } = useAction();

  async function join(m: Ministry) {
    if (await run(m.id, () => data!.joinMinistry(m.id))) reload();
  }
  function leave(m: Ministry, pending: boolean) {
    Alert.alert(pending ? t('ministries.withdraw') : t('ministries.leave'), t('ministries.leaveConfirm', { name: m.name }), [
      { text: t('ministries.cancel'), style: 'cancel' },
      {
        text: pending ? t('ministries.withdraw') : t('ministries.leave'),
        style: 'destructive',
        onPress: async () => {
          if (await run(m.id, () => data!.leaveMinistry(m.id))) reload();
        },
      },
    ]);
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={t('tabs.ministries')} subtitle={t('ministries.subtitle')} />
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}>
        {!allowed ? <EmptyCard>{t('ministries.noAccess')}</EmptyCard> : null}
        {loading ? <Loading /> : null}
        {error ? <ErrorCard message={error} onRetry={reload} /> : null}

        {list ? (
          <>
            <SectionTitle>{t('ministries.mine')}</SectionTitle>
            {list.mine.length === 0 ? <EmptyCard>{t('ministries.noneMine')}</EmptyCard> : null}
            {list.mine.map((m) => {
              const pending = m.status === 'PENDING';
              return (
                <MinistryCard
                  key={m.id}
                  ministry={m}
                  status={pending ? t('ministries.pending') : t('ministries.member')}
                  action={
                    <Button
                      label={pending ? t('ministries.withdraw') : t('ministries.leave')}
                      onPress={() => leave(m, pending)}
                      variant="secondary"
                      busy={busy === m.id}
                    />
                  }
                  error={errorFor(m.id)}
                />
              );
            })}

            <SectionTitle>{t('ministries.open')}</SectionTitle>
            {list.open.length === 0 ? <EmptyCard>{t('ministries.noneOpen')}</EmptyCard> : null}
            {list.open.map((m) => (
              <MinistryCard
                key={m.id}
                ministry={m}
                status={m.requiresApproval ? t('ministries.needsApproval') : null}
                action={
                  <Button
                    label={m.requiresApproval ? t('ministries.askToJoin') : t('ministries.join')}
                    onPress={() => join(m)}
                    busy={busy === m.id}
                  />
                }
                error={errorFor(m.id)}
              />
            ))}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function MinistryCard({
  ministry,
  status,
  action,
  error,
}: {
  ministry: Ministry;
  status: string | null;
  action: React.ReactNode;
  error: string | null;
}) {
  return (
    <Card>
      <View style={{ gap: 4 }}>
        <Text style={styles.rowTitle}>{ministry.name}</Text>
        {ministry.meetingSchedule ? <Text style={styles.rowMeta}>{ministry.meetingSchedule}</Text> : null}
        {status ? <Text style={[styles.rowMeta, { color: colors.ink, fontWeight: '600' }]}>{status}</Text> : null}
        {ministry.description ? (
          <Text style={styles.rowDesc} numberOfLines={4}>
            {ministry.description}
          </Text>
        ) : null}
      </View>
      <View style={{ marginTop: 12 }}>{action}</View>
      {error ? (
        <Text style={{ marginTop: 8, fontSize: 14, color: colors.danger }} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </Card>
  );
}
