import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import type { PrayerPrivacy } from '@/api/types';
import { useAuth } from '@/auth/session';
import { useAction } from '@/data/use-action';
import { useLoad } from '@/data/use-load';
import { t } from '@/i18n';
import { Button, Card, Field, PreviewBanner, SectionTitle, styles } from '@/ui/components';
import { formatDate } from '@/ui/format';
import { EmptyCard, ErrorCard, Loading } from '@/ui/states';
import { colors, radius } from '@/ui/theme';

// Prayer requests, as on Portal → Prayer. The privacy choices and the permission wording come
// from the CHMS, so the app never words them itself.

export default function PrayerScreen() {
  const { preview, data } = useAuth();
  const load = useCallback(() => data!.prayer(), [data]);
  const { data: prayer, error, loading, refreshing, refresh, reload } = useLoad(data ? load : null);
  const { busy, run, errorFor } = useAction();

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [requestedFor, setRequestedFor] = useState('');
  const [privacy, setPrivacy] = useState<PrayerPrivacy>('CLERGY_ONLY');
  const [consent, setConsent] = useState(false);
  const [showName, setShowName] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const option = prayer?.privacyOptions.find((o) => o.value === privacy) ?? null;
  const shares = !!option?.consent;

  async function send() {
    setNotice(null);
    if (subject.trim().length < 3 || body.trim().length < 5) return setNotice(t('prayer.missing'));
    if (shares && !consent) return setNotice(t('prayer.needConsent'));
    const ok = await run('send', () =>
      data!.submitPrayer({
        subject: subject.trim(),
        body: body.trim(),
        requestedFor: requestedFor.trim() || null,
        privacy,
        consent: shares ? consent : false,
        showName: shares ? showName : false,
      }),
    );
    if (ok) {
      setSubject('');
      setBody('');
      setRequestedFor('');
      setConsent(false);
      setShowName(false);
      setPrivacy('CLERGY_ONLY');
      setNotice(t('prayer.sent'));
      reload();
    }
  }

  function stopSharing(consentId: string) {
    Alert.alert(t('prayer.stopSharing'), t('prayer.stopConfirm'), [
      { text: t('ministries.cancel'), style: 'cancel' },
      {
        text: t('prayer.stopSharing'),
        style: 'destructive',
        onPress: async () => {
          if (await run(consentId, () => data!.withdrawPrayerConsent(consentId))) reload();
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {preview ? <PreviewBanner /> : null}
      <ScrollView
        contentContainerStyle={s.page}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}>
        {loading ? <Loading /> : null}
        {error ? <ErrorCard message={error} onRetry={reload} /> : null}

        {prayer ? (
          <>
            <SectionTitle>{t('prayer.new')}</SectionTitle>
            <Card style={{ gap: 14 }}>
              <Field label={t('prayer.subject')} value={subject} onChangeText={setSubject} maxLength={120} />
              <Field
                label={t('prayer.body')}
                value={body}
                onChangeText={setBody}
                maxLength={4000}
                multiline
                style={[styles.input, { minHeight: 110, paddingTop: 12, textAlignVertical: 'top' }]}
              />
              <Field label={t('prayer.for')} value={requestedFor} onChangeText={setRequestedFor} maxLength={120} />

              <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={t('prayer.who')}>
                <Text style={styles.label}>{t('prayer.who')}</Text>
                {prayer.privacyOptions.map((o) => {
                  const on = o.value === privacy;
                  return (
                    <Pressable
                      key={o.value}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      onPress={() => {
                        setPrivacy(o.value);
                        setConsent(false);
                      }}
                      style={[s.option, on && s.optionOn]}>
                      <View style={[s.dot, on && s.dotOn]} />
                      <Text style={s.optionText}>{o.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {option?.consent ? (
                <View style={s.consent}>
                  <Text style={s.consentText}>{option.consent}</Text>
                  <View style={s.switchRow}>
                    <Text style={styles.label}>{t('prayer.agree')}</Text>
                    <Switch accessibilityLabel={t('prayer.agree')} value={consent} onValueChange={setConsent} trackColor={{ true: colors.brand }} />
                  </View>
                  <View style={s.switchRow}>
                    <Text style={styles.label}>{t('prayer.showName')}</Text>
                    <Switch accessibilityLabel={t('prayer.showName')} value={showName} onValueChange={setShowName} trackColor={{ true: colors.brand }} />
                  </View>
                </View>
              ) : null}

              <Button label={t('prayer.send')} onPress={send} busy={busy === 'send'} />
              {notice || errorFor('send') ? (
                <Text style={s.notice} accessibilityRole="alert">
                  {errorFor('send') ?? notice}
                </Text>
              ) : null}
            </Card>

            <SectionTitle>{t('prayer.mine')}</SectionTitle>
            {prayer.mine.length === 0 ? <EmptyCard>{t('prayer.noneMine')}</EmptyCard> : null}
            {prayer.mine.map((p) => (
              <Card key={p.id}>
                <Text style={styles.rowTitle}>{p.subject}</Text>
                <Text style={styles.rowMeta}>
                  {[prayer.privacyOptions.find((o) => o.value === p.privacy)?.label, p.createdAt ? formatDate(p.createdAt) : null]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
                <Text style={styles.rowDesc}>{p.body}</Text>
                {p.waitingForApproval ? <Text style={styles.rowDesc}>{t('prayer.waiting')}</Text> : null}
                {p.answerNote ? <Text style={styles.rowDesc}>{t('prayer.answer', { note: p.answerNote })}</Text> : null}
                {p.activeConsents.map((c) => (
                  <View key={c.id} style={{ marginTop: 10 }}>
                    <Button label={t('prayer.stopSharing')} onPress={() => stopSharing(c.id)} variant="secondary" busy={busy === c.id} />
                    {errorFor(c.id) ? <Text style={s.notice}>{errorFor(c.id)}</Text> : null}
                  </View>
                ))}
              </Card>
            ))}

            <SectionTitle>{t('prayer.shared')}</SectionTitle>
            {prayer.shared.length === 0 ? <EmptyCard>{t('prayer.noneShared')}</EmptyCard> : null}
            {prayer.shared.map((p) => (
              <Card key={p.id}>
                <Text style={styles.rowTitle}>{p.subject}</Text>
                <Text style={styles.rowMeta}>{[p.name, p.createdAt ? formatDate(p.createdAt) : null].filter(Boolean).join(' · ')}</Text>
                <Text style={styles.rowDesc}>{p.body}</Text>
                {p.answerNote ? <Text style={styles.rowDesc}>{t('prayer.answer', { note: p.answerNote })}</Text> : null}
              </Card>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12, paddingBottom: 40 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.field,
    borderRadius: radius.field,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  optionOn: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.field },
  dotOn: { borderColor: colors.brand, borderWidth: 6 },
  optionText: { fontSize: 15, color: colors.ink, flexShrink: 1 },
  consent: { gap: 10, backgroundColor: colors.background, borderRadius: radius.field, padding: 14 },
  consentText: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  notice: { fontSize: 14, color: colors.ink, lineHeight: 20, marginTop: 4 },
});
