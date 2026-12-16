import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { t } from '@/i18n';
import { Button } from '@/ui/components';
import { colors, radius } from '@/ui/theme';

// The card image comes from the CHMS exactly as on Portal → My Card (1012 × 638).
const RATIO = 1012 / 638;

/** The member's card. Tap to show it large, for staff to scan the code. */
export function MemberCardImage({ svg, name }: { svg: string; name: string }) {
  const [big, setBig] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('card.title')}, ${name}. ${t('card.show')}`}
        onPress={() => setBig(true)}
        style={s.frame}>
        <View style={{ width: '100%', aspectRatio: RATIO }}>
          <SvgXml xml={svg} width="100%" height="100%" />
        </View>
      </Pressable>
      <Text style={s.hint}>{t('card.hint')}</Text>
      <Modal visible={big} animationType="fade" onRequestClose={() => setBig(false)} supportedOrientations={['portrait', 'landscape']}>
        <SafeAreaView style={s.modal}>
          <View style={{ width: '100%', aspectRatio: RATIO }} accessible accessibilityLabel={`${t('card.title')}, ${name}`}>
            <SvgXml xml={svg} width="100%" height="100%" />
          </View>
          <View style={{ width: '100%', marginTop: 24 }}>
            <Button label={t('card.close')} onPress={() => setBig(false)} variant="secondary" />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  frame: { borderRadius: radius.hero, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  hint: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  modal: { flex: 1, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', padding: 20 },
});
