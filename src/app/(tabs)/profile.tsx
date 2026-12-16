import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { can } from '@/auth/can';
import { useAuth } from '@/auth/session';
import { APP_VERSION } from '@/config';
import { t } from '@/i18n';
import { useLoad } from '@/data/use-load';
import { sampleChurchName } from '@/preview/sample';
import { ErrorCard, Loading } from '@/ui/states';
import { Button, Card, PreviewBanner, ScreenHeader, styles } from '@/ui/components';
import { MemberCardImage } from '@/ui/member-card';
import { colors, radius } from '@/ui/theme';

export default function ProfileScreen() {
  const auth = useAuth();
  const { me, preview, data } = auth;
  const loadFamily = useCallback(() => data!.family(), [data]);
  const loadDevices = useCallback(() => data!.devices(), [data]);
  const loadCard = useCallback(() => data!.card(), [data]);
  const showCard = can(me, 'self.card');
  const card = useLoad(data && showCard ? loadCard : null);
  const family = useLoad(data ? loadFamily : null);
  const devices = useLoad(data ? loadDevices : null);
  const [bioMessage, setBioMessage] = useState<string | null>(null);

  const fullName = me?.member ? `${me.member.firstName} ${me.member.lastName}` : (me?.user.displayName ?? '');

  async function toggleBiometric(on: boolean) {
    setBioMessage(await auth.setBiometric(on));
  }

  function confirmSignOutEverywhere() {
    Alert.alert(t('profile.signOutAll'), t('profile.signOutAllConfirm'), [
      { text: t('profile.cancel'), style: 'cancel' },
      { text: t('profile.signOutAll'), style: 'destructive', onPress: () => auth.signOutEverywhere() },
    ]);
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={s.page}>
        {card.data?.linked ? (
          <MemberCardImage svg={card.data.svg} name={fullName} />
        ) : (
          <View style={s.card} accessible accessibilityLabel={`${t('profile.card')}. ${fullName}`}>
            <Text style={s.cardLabel}>{t('profile.card')}</Text>
            <Text style={s.cardName}>{fullName}</Text>
            {me?.member ? (
              <Text style={s.cardText}>{t('profile.memberNo', { number: me.member.memberNumber })}</Text>
            ) : null}
            {preview ? <Text style={s.cardText}>{sampleChurchName}</Text> : null}
            {card.data && !card.data.linked ? <Text style={s.cardText}>{t('card.notLinked')}</Text> : null}
          </View>
        )}
        {card.error ? <ErrorCard message={card.error} onRetry={card.reload} /> : null}

        {can(me, 'self.prayer') || can(me, 'self.giving') ? (
          <Card style={{ paddingVertical: 4 }}>
            {can(me, 'self.prayer') ? <LinkRow label={t('more.prayer')} icon="heart-outline" href="/prayer" /> : null}
            {can(me, 'self.prayer') && can(me, 'self.giving') ? <View style={s.rowBorder} /> : null}
            {can(me, 'self.giving') ? <LinkRow label={t('more.giving')} icon="gift-outline" href="/giving" /> : null}
          </Card>
        ) : null}

        {family.loading ? <Loading /> : null}
        {family.error ? <ErrorCard message={family.error} onRetry={family.reload} /> : null}
        {family.data && (!family.data.linked || family.data.families.length === 0) ? (
          <Card>
            <Text style={[styles.rowTitle, { marginBottom: 4 }]}>{t('profile.family')}</Text>
            <Text style={styles.rowDesc}>
              {family.data.linked ? t('profile.familyNone') : t('profile.notLinked')}
            </Text>
          </Card>
        ) : null}
        {family.data?.families.map((f) => (
          <Card key={f.id} style={{ paddingTop: 12, paddingBottom: 4 }}>
            <Text style={[styles.rowTitle, { marginBottom: 4 }]}>
              {t('profile.family')} · {f.name}
            </Text>
            {f.members.map((m, i) => (
              <View key={m.id} style={[s.familyRow, i > 0 && s.rowBorder]}>
                <Text style={s.familyName}>
                  {m.name}
                  {m.isMe ? ` (${t('profile.you')})` : ''}
                </Text>
                <Text style={s.muted}>{m.householdRole}</Text>
              </View>
            ))}
          </Card>
        ))}

        <Card style={{ paddingVertical: 4 }}>
          <View style={s.settingRow}>
            <Text style={s.settingLabel} nativeID="bio-label">
              {t('profile.biometric')}
            </Text>
            <Switch
              accessibilityLabel={t('profile.biometric')}
              value={auth.biometric}
              onValueChange={toggleBiometric}
              trackColor={{ true: colors.brand }}
            />
          </View>
          {bioMessage ? <Text style={[s.muted, { paddingBottom: 8 }]}>{bioMessage}</Text> : null}
          <View style={[s.settingRow, s.rowBorder]}>
            <Text style={s.settingLabel}>{t('profile.language')}</Text>
            <Text style={s.muted}>{t('profile.english')}</Text>
          </View>
          <View style={[s.settingRow, s.rowBorder]}>
            <Text style={s.settingLabel}>{t('profile.devices')}</Text>
            <Text style={s.muted}>{devices.data ? String(devices.data.filter((d) => d.active).length) : '–'}</Text>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label={t('profile.signOut')} onPress={auth.signOut} variant="secondary" />
          </View>
          <View style={{ flex: 1 }}>
            <Button label={t('profile.signOutAll')} onPress={confirmSignOutEverywhere} variant="danger" />
          </View>
        </View>
        <Text style={[s.muted, { textAlign: 'center' }]}>{t('profile.version', { version: APP_VERSION })}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function LinkRow({ label, icon, href }: { label: string; icon: React.ComponentProps<typeof Ionicons>['name']; href: '/prayer' | '/giving' }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(href)} style={s.settingRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Ionicons name={icon} size={22} color={colors.brand} />
        <Text style={s.settingLabel}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.tabInactive} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12 },
  card: {
    backgroundColor: colors.brand,
    borderRadius: radius.hero,
    padding: 16,
  },
  cardLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', color: '#dce5ff' },
  cardName: { fontSize: 20, fontWeight: '700', color: colors.onBrand, marginTop: 4 },
  cardText: { fontSize: 14, color: colors.onBrandMuted, marginTop: 2 },
  familyRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  familyName: { fontSize: 15, fontWeight: '600', color: colors.ink, flexShrink: 1 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  muted: { fontSize: 15, color: colors.muted },
  settingRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingLabel: { fontSize: 15, fontWeight: '500', color: colors.ink, flexShrink: 1 },
});
