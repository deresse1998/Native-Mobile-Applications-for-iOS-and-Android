import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { t } from '@/i18n';
import { colors, radius, space } from '@/ui/theme';

export function PreviewBanner() {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.bannerText}>{t('app.preview.banner')}</Text>
    </View>
  );
}

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.h1} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text style={styles.h2} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  busy,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'link';
  disabled?: boolean;
  busy?: boolean;
}) {
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole={variant === 'link' ? 'link' : 'button'}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        variant === 'primary' && { backgroundColor: pressed ? colors.brandPressed : colors.brand },
        (variant === 'secondary' || variant === 'danger') && styles.btnOutline,
        variant === 'link' && styles.btnLink,
        off && { opacity: 0.6 },
      ]}>
      <Text
        style={[
          styles.btnText,
          variant === 'primary' && { color: colors.onBrand },
          variant === 'secondary' && { color: colors.ink },
          variant === 'danger' && { color: colors.danger },
          variant === 'link' && { color: colors.brand, fontWeight: '500' },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label} nativeID={`label-${label}`}>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.tabInactive}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function Note({ children }: { children: string }) {
  return <Text style={styles.note}>{children}</Text>;
}

export const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#fff4d6',
    paddingVertical: space.sm,
    paddingHorizontal: space.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#ead9a6',
  },
  bannerText: { color: '#5c4400', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  h1: { fontSize: 28, fontWeight: '700', color: colors.ink },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: space.xs },
  sub: { fontSize: 15, color: colors.muted, marginTop: space.xs },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: space.lg,
  },
  btn: {
    minHeight: 52,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  btnOutline: { borderWidth: 1, borderColor: colors.field, backgroundColor: colors.surface, minHeight: 48 },
  btnLink: { minHeight: 44, alignSelf: 'center' },
  btnText: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  label: { fontSize: 15, fontWeight: '600', color: colors.ink },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.field,
    borderRadius: radius.field,
    paddingHorizontal: 14,
    fontSize: 17,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  note: {
    backgroundColor: colors.background,
    borderRadius: radius.field,
    padding: 14,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
  rowMeta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  rowDesc: { fontSize: 15, color: colors.muted, marginTop: space.xs, lineHeight: 21 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: space.md },
});
