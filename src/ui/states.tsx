import { ActivityIndicator, Text, View } from 'react-native';

import { t } from '@/i18n';
import { Button, Card, styles } from '@/ui/components';
import { colors } from '@/ui/theme';

export function Loading() {
  return (
    <View style={{ padding: 24, alignItems: 'center' }} accessibilityLabel={t('state.loading')}>
      <ActivityIndicator color={colors.brand} />
    </View>
  );
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card>
      <Text style={[styles.rowDesc, { color: colors.ink, marginTop: 0 }]} accessibilityRole="alert">
        {message}
      </Text>
      <View style={{ marginTop: 12 }}>
        <Button label={t('state.retry')} onPress={onRetry} variant="secondary" />
      </View>
    </Card>
  );
}

export function EmptyCard({ children }: { children: string }) {
  return (
    <Card>
      <Text style={[styles.rowDesc, { marginTop: 0 }]}>{children}</Text>
    </Card>
  );
}
