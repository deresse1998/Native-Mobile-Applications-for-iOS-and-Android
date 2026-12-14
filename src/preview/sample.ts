// Sample placeholders for the preview, matching the approved M2 wireframes.
// Everything in [BRACKETS] stands for text that will come from the church's own records.
// Do not replace these with invented names, services, feasts or religious wording.

import type { Device, Me } from '@/api/types';

export type Announcement = { id: string; title: string; posted: string; summary: string };
export type NextService = { name: string; when: string; location: string };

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
  capabilities: ['self.profile', 'self.card'],
  staffAccount: false,
};

export const sampleChurchName = '[CHURCH NAME]';

export const sampleNextService: NextService = {
  name: '[SERVICE NAME]',
  when: '[DAY, DATE] · [TIME]',
  location: '[LOCATION]',
};

export const sampleAnnouncements: Announcement[] = [
  { id: 'a1', title: '[ANNOUNCEMENT TITLE]', posted: 'Posted [DATE]', summary: '[Short summary from the CHMS]' },
  { id: 'a2', title: '[ANNOUNCEMENT TITLE]', posted: 'Posted [DATE]', summary: '[Short summary from the CHMS]' },
];

export const sampleNews = { title: '[NEWS HEADLINE]', date: '[DATE]' };

export const sampleFamily = [
  { id: 'f1', name: '[FAMILY MEMBER]', relation: '[RELATION]' },
  { id: 'f2', name: '[FAMILY MEMBER]', relation: '[RELATION]' },
  { id: 'f3', name: '[FAMILY MEMBER]', relation: '[RELATION]' },
];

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
