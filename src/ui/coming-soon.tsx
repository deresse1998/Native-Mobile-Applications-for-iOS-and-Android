import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/session';
import { t } from '@/i18n';
import { Card, PreviewBanner, ScreenHeader, styles } from '@/ui/components';
import { colors } from '@/ui/theme';

/** Tabs that the next M2 step fills in, once the CHMS shares church information with the app. */
export function ComingSoon({ title, subtitle, body }: { title: string; subtitle: string; body: string }) {
  const { preview } = useAuth();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScreenHeader title={title} subtitle={subtitle} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Card>
          <View style={{ gap: 6 }}>
            <Text style={styles.rowTitle}>{t('soon.title')}</Text>
            <Text style={styles.rowDesc}>{body}</Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
