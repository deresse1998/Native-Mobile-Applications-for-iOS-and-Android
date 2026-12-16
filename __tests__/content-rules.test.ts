import { readFileSync } from 'fs';
import { join } from 'path';

import { t } from '@/i18n';
import * as sample from '@/preview/sample';

// Guard rails from the project lead: no invented church content, English only for now,
// tokens only in secure storage.

describe('content rules', () => {
  it('preview data is placeholders only', () => {
    const strings: string[] = [];
    const walk = (v: unknown) => {
      if (typeof v === 'string') strings.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    const cal = sample.sampleCalendar();
    walk([
      sample.sampleChurchName,
      sample.sampleAnnouncements.map((a) => [a.title, a.summary, a.body]),
      sample.sampleNews.map((n) => [n.title, n.summary, n.body]),
      cal.items.map((i) => [i.title, i.location, i.description || '[x]', i.category ?? '[x]']),
      sample.sampleFamily.families.map((f) => [f.name, f.members.map((m) => [m.name, m.householdRole])]),
      sample.sampleMe.member?.firstName,
      sample.sampleEvents().map((e) => [e.title, e.description, e.location]),
      [...sample.sampleMinistries.mine, ...sample.sampleMinistries.open].map((m) => [m.name, m.description, m.meetingSchedule]),
      sample.samplePrayer.privacyOptions.map((o) => [o.label, o.consent ?? '[x]']),
      sample.samplePrayer.mine.map((p) => [p.subject, p.body]),
      sample.samplePrayer.shared.map((p) => [p.subject, p.body, p.name]),
      sample.sampleGiving.gifts.map((g) => [g.fund, g.amount, g.receivedOn, g.receiptNumbers]),
      sample.sampleGiving.totalThisYear,
    ]);
    // The stand-in card image carries only placeholder text.
    for (const m of sample.sampleCardSvg.matchAll(/>([^<]+)</g)) {
      if (m[1].trim()) expect(m[1]).toMatch(/\[[^\]]+\]/);
    }
    for (const s of strings) expect(s).toMatch(/\[[^\]]+\]/);
  });

  it('fills message variables', () => {
    expect(t('home.welcome', { name: 'Abebe' })).toBe('Welcome, Abebe');
  });

  it('keeps the refresh token in secure storage, never AsyncStorage', () => {
    const src = readFileSync(join(__dirname, '../src/auth/secure-store.ts'), 'utf8');
    expect(src).toContain('WHEN_UNLOCKED_THIS_DEVICE_ONLY');
    const session = readFileSync(join(__dirname, '../src/auth/session.tsx'), 'utf8');
    expect(session).not.toMatch(/AsyncStorage/);
  });
});
