import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { t } from '@/i18n';
import { useLoad } from '@/data/use-load';
import { sampleChurchName } from '@/preview/sample';
import { Button, Field, Note } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function SignInScreen() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const loadConfig = useCallback(() => auth.api!.config(), [auth.api]);
  const config = useLoad(auth.api ? loadConfig : null);
  const churchName = config.data?.church?.name || sampleChurchName;
  const appOff = config.data ? !config.data.enabled : false;

  async function submit() {
    if (!email.trim() || !password) {
      setMessage(t('signIn.missing'));
      return;
    }
    setBusy(true);
    setMessage(null);
    const res = await auth.signIn(email, password);
    setBusy(false);
    if (res.kind === 'message') setMessage(res.message);
    else setPassword('');
  }

  async function forgot() {
    setMessage(await auth.forgotPassword(email));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
          <View style={s.top}>
            {/* The church logo goes here once clergy approve it. */}
            <View style={s.logo} accessibilityLabel="Church logo placeholder">
              <Text style={s.logoText}>Church logo</Text>
            </View>
            <Text style={s.church} accessibilityRole="header">
              {churchName}
            </Text>
            <Text style={s.tagline}>{t('signIn.title')}</Text>
          </View>

          <View style={{ gap: 16 }}>
            <Field
              label={t('signIn.email')}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="username"
              placeholder="you@example.com"
            />
            <Field
              label={t('signIn.password')}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="current-password"
              textContentType="password"
              placeholder="Your password"
              onSubmitEditing={submit}
            />
            {message ? (
              <Text style={s.message} accessibilityLiveRegion="polite" accessibilityRole="alert">
                {message}
              </Text>
            ) : null}
            <Button label={t('signIn.submit')} onPress={submit} busy={busy} disabled={!auth.connected} />
            <Button label={t('signIn.forgot')} onPress={forgot} variant="link" disabled={!auth.connected} />
          </View>

          <Note>{!auth.connected ? t('signIn.notConnected') : appOff ? t('signIn.appOff') : t('signIn.help')}</Note>
          <Button label={t('signIn.preview')} onPress={auth.startPreview} variant="secondary" />

          <Text style={s.office}>{t('signIn.office')}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { padding: 28, paddingTop: 40, gap: 24 },
  top: { alignItems: 'center', gap: 12 },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 20,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 11, color: colors.muted },
  church: { fontSize: 26, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  tagline: { fontSize: 16, color: colors.muted, textAlign: 'center' },
  message: { fontSize: 15, color: colors.danger, lineHeight: 21 },
  office: { fontSize: 14, color: colors.muted, textAlign: 'center' },
});
