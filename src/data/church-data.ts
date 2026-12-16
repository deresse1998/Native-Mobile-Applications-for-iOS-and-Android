import type { MobileApi } from '@/api/client';
import type {
  Announcement,
  AppEvent,
  Calendar,
  Device,
  Family,
  Giving,
  MemberCard,
  Ministries,
  NewPrayer,
  NewsPage,
  PrayerOverview,
  RegistrationStatus,
} from '@/api/types';
import {
  sampleAnnouncements,
  sampleCalendar,
  sampleCardSvg,
  sampleChurchName,
  sampleDevices,
  sampleEvents,
  sampleFamily,
  sampleGiving,
  sampleMinistries,
  sampleNews,
  samplePrayer,
} from '@/preview/sample';

/**
 * Where the screens get church information. The live source asks the CHMS; the preview
 * source returns placeholders in the same shape, so screens never need to know which.
 */
export interface ChurchData {
  churchName(): Promise<string | null>;
  announcements(): Promise<Announcement[]>;
  news(page?: number): Promise<NewsPage>;
  calendar(days?: number): Promise<Calendar>;
  family(): Promise<Family>;
  devices(): Promise<Device[]>;
  // M3: member services
  events(): Promise<AppEvent[]>;
  register(eventId: string, partySize: number): Promise<RegistrationStatus>;
  cancelRegistration(registrationId: string): Promise<void>;
  ministries(): Promise<Ministries>;
  joinMinistry(ministryId: string): Promise<'PENDING' | 'APPROVED'>;
  leaveMinistry(ministryId: string): Promise<void>;
  card(): Promise<MemberCard>;
  prayer(): Promise<PrayerOverview>;
  submitPrayer(input: NewPrayer): Promise<void>;
  withdrawPrayerConsent(consentId: string): Promise<void>;
  giving(): Promise<Giving>;
}

export function liveData(api: MobileApi): ChurchData {
  return {
    churchName: async () => (await api.config()).church?.name ?? null,
    announcements: () => api.announcements(),
    news: (page = 1) => api.news(page),
    calendar: (days = 31) => api.calendar({ days }),
    family: () => api.family(),
    devices: () => api.devices(),
    events: () => api.events(),
    register: (id, partySize) => api.register(id, partySize),
    cancelRegistration: (id) => api.cancelRegistration(id),
    ministries: () => api.ministries(),
    joinMinistry: (id) => api.joinMinistry(id),
    leaveMinistry: (id) => api.leaveMinistry(id),
    card: () => api.card(),
    prayer: () => api.prayer(),
    submitPrayer: async (input) => {
      await api.submitPrayer(input);
    },
    withdrawPrayerConsent: (id) => api.withdrawPrayerConsent(id),
    giving: () => api.giving(),
  };
}

/**
 * Preview: placeholders, with taps remembered on this phone only so the screens can be tried.
 * Nothing is sent anywhere.
 */
export function createPreviewData(): ChurchData {
  let events = sampleEvents();
  const ministries: Ministries = structuredClone(sampleMinistries);
  const prayer: PrayerOverview = structuredClone(samplePrayer);
  let n = 0;
  return {
    churchName: async () => sampleChurchName,
    announcements: async () => sampleAnnouncements,
    news: async () => ({ page: 1, pages: 1, articles: sampleNews }),
    calendar: async () => sampleCalendar(),
    family: async () => sampleFamily,
    devices: async () => sampleDevices,
    events: async () => events,
    register: async (id, partySize) => {
      events = events.map((e) =>
        e.id === id ? { ...e, myRegistration: { id: `r-${id}`, status: 'REGISTERED', partySize, waitPosition: null } } : e,
      );
      return 'REGISTERED';
    },
    cancelRegistration: async (regId) => {
      events = events.map((e) => (e.myRegistration?.id === regId ? { ...e, myRegistration: null } : e));
    },
    ministries: async () => structuredClone(ministries),
    joinMinistry: async (id) => {
      const m = ministries.open.find((x) => x.id === id);
      if (!m) return 'PENDING';
      const status = m.requiresApproval ? 'PENDING' : 'APPROVED';
      ministries.open = ministries.open.filter((x) => x.id !== id);
      ministries.mine.push({ ...m, status, role: 'MEMBER' });
      return status;
    },
    leaveMinistry: async (id) => {
      const m = ministries.mine.find((x) => x.id === id);
      ministries.mine = ministries.mine.filter((x) => x.id !== id);
      if (m) ministries.open.push({ id: m.id, name: m.name, description: m.description, meetingSchedule: m.meetingSchedule, requiresApproval: m.requiresApproval });
    },
    card: async () => ({ linked: true, memberNumber: '[NUMBER]', svg: sampleCardSvg }),
    prayer: async () => structuredClone(prayer),
    submitPrayer: async (input) => {
      n += 1;
      const shared = input.privacy === 'CONGREGATION' || input.privacy === 'PUBLIC';
      prayer.mine.unshift({
        id: `new-${n}`,
        subject: input.subject,
        body: input.body,
        requestedFor: input.requestedFor ?? null,
        privacy: input.privacy,
        status: 'NEW',
        waitingForApproval: input.privacy === 'PUBLIC',
        answerNote: null,
        createdAt: new Date().toISOString(),
        activeConsents: shared ? [{ id: `consent-${n}`, purpose: input.privacy, givenAt: new Date().toISOString() }] : [],
      });
    },
    withdrawPrayerConsent: async (id) => {
      for (const p of prayer.mine) p.activeConsents = p.activeConsents.filter((c) => c.id !== id);
    },
    giving: async () => sampleGiving,
  };
}
