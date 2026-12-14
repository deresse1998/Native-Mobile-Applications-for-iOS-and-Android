import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Device } from '@/api/types';
import { useAuth } from '@/auth/session';
import { APP_VERSION } from '@/config';
import { t } from '@/i18n';
import { sampleChurchName, sampleDevices, sampleFamily } from '@/preview/sample';
import { Button, Card, PreviewBanner, ScreenHeader, styles } from '@/ui/components';
import { colors, radius } from '@/ui/theme';

export default function ProfileScreen() {
  const auth = useAuth();
  const { me, preview, api } = auth;
  const [devices, setDevices] = useState<Device[] | null>(preview ? sampleDevices : null);
  const [bioMessage, setBioMessage] = useState<string | null>(null);

  useEffect(() => {
    if (preview || !api) return;
    let live = true;
    api
      .devices()
      .then((list) => live && setDevices(list))
      .catch(() => live && setDevices(null));
    return () => {
      live = false;
    };
  }, [api, preview]);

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
        <View style={s.card} accessible accessibilityLabel={`${t('profile.card')}. ${fullName}`}>
          <View style={{ flex: 1 }}>
            <Text style={s.cardLabel}>{t('profile.card')}</Text>
            <Text style={s.cardName}>{fullName}</Text>
            {me?.member ? (
              <Text style={s.cardText}>{t('profile.memberNo', { number: me.member.memberNumber })}</Text>
            ) : null}
            {preview ? <Text style={s.cardText}>{sampleChurchName}</Text> : null}
          </View>
          {/* Placeholder: the scannable card code is designed with the check-in work in M3. */}
          <View style={s.qr}>
            <Text style={s.qrText}>{t('profile.qr')}</Text>
          </View>
        </View>

        <Card>
          <Text style={[styles.rowTitle, { marginBottom: 4 }]}>{t('profile.family')}</Text>
          {preview ? (
            sampleFamily.map((f, i) => (
              <View key={f.id} style={[s.familyRow, i > 0 && s.rowBorder]}>
                <Text style={s.familyName}>{f.name}</Text>
                <Text style={s.muted}>{f.relation}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.rowDesc}>{t('profile.familyLater')}</Text>
          )}
        </Card>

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
            <Text style={s.muted}>{devices ? String(devices.filter((d) => d.active).length) : '–'}</Text>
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

const s = StyleSheet.create({
  page: { padding: 20, gap: 12 },
  card: {
    backgroundColor: colors.brand,
    borderRadius: radius.hero,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase', color: '#dce5ff' },
  cardName: { fontSize: 20, fontWeight: '700', color: colors.onBrand, marginTop: 4 },
  cardText: { fontSize: 14, color: colors.onBrandMuted, marginTop: 2 },
  qr: {
    width: 76,
    height: 76,
    backgroundColor: colors.surface,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrText: { fontSize: 11, color: colors.muted },
  familyRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  familyName: { fontSize: 15, fontWeight: '600', color: colors.ink },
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
