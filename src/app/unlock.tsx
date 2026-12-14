import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { t } from '@/i18n';
import { Button } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function UnlockScreen() {
  const auth = useAuth();

  useEffect(() => {
    auth.unlock();
    // Ask once when the screen opens; the button asks again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={s.page}>
      <View style={{ gap: 24, width: '100%' }}>
        <Text style={s.h1} accessibilityRole="header">
          {t('unlock.title')}
        </Text>
        <Button label={t('unlock.button')} onPress={auth.unlock} />
        <Button label={t('unlock.signOut')} onPress={auth.signOut} variant="link" />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.surface, padding: 28, justifyContent: 'center' },
  h1: { fontSize: 24, fontWeight: '700', color: colors.ink, textAlign: 'center' },
});
