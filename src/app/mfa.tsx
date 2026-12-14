import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { t } from '@/i18n';
import { Button, Field } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function MfaScreen() {
  const auth = useAuth();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    if (!code.trim()) return;
    setBusy(true);
    setMessage(null);
    const res = await auth.verifyMfa(code);
    setBusy(false);
    if (res.kind === 'message') setMessage(res.message);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <View style={{ alignSelf: 'flex-start' }}>
          <Button label={t('mfa.back')} onPress={auth.cancelMfa} variant="link" />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={s.h1} accessibilityRole="header">
            {t('mfa.title')}
          </Text>
          <Text style={s.body}>{recovery ? t('mfa.recoveryHint') : t('mfa.body')}</Text>
        </View>
        <Field
          label={t('mfa.code')}
          value={code}
          onChangeText={setCode}
          keyboardType={recovery ? 'default' : 'number-pad'}
          autoComplete={recovery ? 'off' : 'one-time-code'}
          textContentType="oneTimeCode"
          autoCapitalize="none"
          maxLength={recovery ? 32 : 6}
          onSubmitEditing={submit}
          style={[s.code]}
        />
        {message ? (
          <Text style={s.message} accessibilityRole="alert">
            {message}
          </Text>
        ) : null}
        <Button label={t('mfa.submit')} onPress={submit} busy={busy} />
        {!recovery ? (
          <Button label={t('mfa.recovery')} onPress={() => setRecovery(true)} variant="link" />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { padding: 28, paddingTop: 16, gap: 24 },
  h1: { fontSize: 26, fontWeight: '700', color: colors.ink },
  body: { fontSize: 16, color: colors.muted, lineHeight: 23 },
  code: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: colors.field,
    borderRadius: 12,
    fontSize: 24,
    letterSpacing: 6,
    textAlign: 'center',
    color: colors.ink,
  },
  message: { fontSize: 15, color: colors.danger, lineHeight: 21 },
});
