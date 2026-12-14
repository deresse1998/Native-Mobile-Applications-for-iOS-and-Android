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
    ]);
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
