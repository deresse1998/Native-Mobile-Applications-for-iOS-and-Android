// Sample placeholders for the preview, matching the approved M2 wireframes.
// Everything in [BRACKETS] stands for text that will come from the church's own records.
// Do not replace these with invented names, services, feasts or religious wording.

import type {
  Announcement,
  AppEvent,
  Calendar,
  CalendarItem,
  Device,
  Family,
  Giving,
  Me,
  Ministries,
  NewsArticle,
  PrayerOverview,
} from '@/api/types';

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
  capabilities: ['self.profile', 'self.card', 'self.participate', 'self.prayer', 'self.giving'],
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
    registrationRequired: kind === 'event',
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

/** Events behind the sample calendar's [EVENT NAME] items (same ids), for registration. */
export function sampleEvents(now = new Date()): AppEvent[] {
  return sampleCalendar(now)
    .items.filter((i) => i.kind === 'event')
    .map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      startsAt: i.startsAt,
      endsAt: i.endsAt,
      location: i.location,
      registrationRequired: true,
      maxPartySize: 4,
      seatsLeft: 20,
      waitlistEnabled: true,
      closedReason: null,
      myRegistration: null,
    }));
}

export const sampleMinistries: Ministries = {
  mine: [
    {
      id: 'g1',
      name: '[MINISTRY NAME]',
      description: '[Ministry description from the CHMS]',
      meetingSchedule: '[MEETING TIME]',
      requiresApproval: true,
      status: 'APPROVED',
      role: 'MEMBER',
    },
  ],
  open: [2, 3].map((n) => ({
    id: `g${n}`,
    name: '[MINISTRY NAME]',
    description: '[Ministry description from the CHMS]',
    meetingSchedule: '[MEETING TIME]',
    requiresApproval: n === 2,
  })),
};

/** A plain stand-in for the church's card image; the real one is drawn by the CHMS. */
export const sampleCardSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1012 638">
  <rect width="1012" height="638" rx="36" fill="#ffffff" stroke="#c4cad8" stroke-width="4"/>
  <rect width="1012" height="160" fill="#2753c4"/>
  <text x="48" y="100" fill="#ffffff" font-size="48" font-weight="700">[CHURCH NAME]</text>
  <rect x="48" y="196" width="210" height="262" rx="18" fill="#eef2fb"/>
  <text x="153" y="340" text-anchor="middle" fill="#2753c4" font-size="40">[PHOTO]</text>
  <text x="300" y="260" fill="#1b2233" font-size="44" font-weight="700">[FULL NAME]</text>
  <text x="300" y="320" fill="#4a5470" font-size="32">[MEMBER NUMBER]</text>
  <rect x="760" y="300" width="200" height="200" fill="#eef2fb"/>
  <text x="860" y="410" text-anchor="middle" fill="#4a5470" font-size="30">[QR CODE]</text>
</svg>`;

/** Privacy choices and wording in preview are placeholders; the live app shows the CHMS's own. */
export const samplePrayer: PrayerOverview = {
  privacyOptions: [
    { value: 'CLERGY_ONLY', label: '[PRIVACY CHOICE 1]', consent: null },
    { value: 'CLERGY_AND_CARE_TEAM', label: '[PRIVACY CHOICE 2]', consent: null },
    { value: 'CONGREGATION', label: '[PRIVACY CHOICE 3]', consent: '[Permission wording from the CHMS]' },
    { value: 'PUBLIC', label: '[PRIVACY CHOICE 4]', consent: '[Permission wording from the CHMS]' },
  ],
  mine: [
    {
      id: 'p1',
      subject: '[MY REQUEST SUBJECT]',
      body: '[My request text]',
      requestedFor: null,
      privacy: 'CLERGY_ONLY',
      status: 'NEW',
      waitingForApproval: false,
      answerNote: null,
      createdAt: null,
      activeConsents: [],
    },
  ],
  shared: [
    {
      id: 'p2',
      subject: '[SHARED REQUEST SUBJECT]',
      body: '[Shared request text]',
      requestedFor: null,
      status: 'NEW',
      answerNote: null,
      name: '[NAME OR "A CHURCH MEMBER"]',
      createdAt: null,
    },
  ],
};

export const sampleGiving: Giving = {
  year: new Date().getFullYear(),
  totalThisYear: '[TOTAL]',
  giveUrl: null,
  gifts: [1, 2].map((n) => ({
    id: `d${n}`,
    receivedOn: '[DATE]',
    fund: '[FUND]',
    method: '[METHOD]',
    amount: '[AMOUNT]',
    refunded: null,
    status: 'RECORDED',
    receiptNumbers: ['[RECEIPT]'],
  })),
  statements: [{ id: 's1', year: new Date().getFullYear() - 1, donorName: '[NAME]', total: '[TOTAL]' }],
};
