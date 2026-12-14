// Sample placeholders for the preview, matching the approved M2 wireframes.
// Everything in [BRACKETS] stands for text that will come from the church's own records.
// Do not replace these with invented names, services, feasts or religious wording.

import type { Announcement, Calendar, CalendarItem, Device, Family, Me, NewsArticle } from '@/api/types';

export const sampleMe: Me = {
  user: { id: 'preview', displayName: '[FULL NAME]', email: '[EMAIL]' },
  member: {
    id: 'preview',
    memberNumber: '[NUMBER]',
    firstName: '[FIRST NAME]',
    lastName: '[LAST NAME]',
    preferredName: null,
    membershipStatus: 'ACTIVE',
  },
  roles: [],
  capabilities: ['self.profile', 'self.card', 'self.participate'],
  staffAccount: false,
};

export const sampleChurchName = '[CHURCH NAME]';

export const sampleAnnouncements: Announcement[] = [1, 2, 3].map((n) => ({
  id: `a${n}`,
  title: '[ANNOUNCEMENT TITLE]',
  summary: '[Short summary from the CHMS]',
  body: '[Full text of the announcement, as published by church staff in the CHMS.]',
  important: false,
  audience: 'MEMBERS',
  ministryName: null,
  publishedAt: null,
  expiresAt: null,
}));

export const sampleNews: NewsArticle[] = [
  {
    id: 'n1',
    slug: 'sample',
    title: '[NEWS HEADLINE]',
    summary: '[Short summary of the article]',
    body: '[Article text, as published by church staff in the CHMS.]',
    author: null,
    publishedAt: null,
  },
];

/** Sample calendar a few days from now, so dates look real but titles stay placeholders. */
export function sampleCalendar(now = new Date()): Calendar {
  const at = (days: number, hour: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };
  const item = (n: number, kind: CalendarItem['kind'], days: number, hour: number): CalendarItem => ({
    id: `c${n}`,
    kind,
    title: kind === 'service' ? '[SERVICE NAME]' : '[EVENT NAME]',
    category: kind === 'service' ? '[SERVICE TYPE]' : null,
    description: kind === 'event' ? '[Event details from the CHMS]' : '',
    startsAt: at(days, hour).toISOString(),
    endsAt: at(days, hour + 2).toISOString(),
    location: '[LOCATION]',
    registrationRequired: false,
  });
  return {
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    from: now.toISOString(),
    to: at(31, 0).toISOString(),
    items: [item(1, 'service', 2, 8), item(2, 'event', 4, 17), item(3, 'service', 9, 8), item(4, 'event', 12, 11)],
  };
}

export const sampleFamily: Family = {
  linked: true,
  families: [
    {
      id: 'f1',
      name: '[FAMILY NAME]',
      members: [
        { id: 'm1', name: '[FULL NAME]', householdRole: '[RELATION]', isMe: true },
        { id: 'm2', name: '[FAMILY MEMBER]', householdRole: '[RELATION]', isMe: false },
        { id: 'm3', name: '[FAMILY MEMBER]', householdRole: '[RELATION]', isMe: false },
      ],
    },
  ],
};

export const sampleDevices: Device[] = [
  {
    id: 'd1',
    platform: 'IOS',
    deviceName: '[THIS PHONE]',
    appVersion: '1.0.0',
    osVersion: null,
    signedInAt: '',
    lastSeenAt: '',
    active: true,
    current: true,
  },
];
