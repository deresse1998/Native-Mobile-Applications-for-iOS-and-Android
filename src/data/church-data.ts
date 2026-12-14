import type { MobileApi } from '@/api/client';
import type { Announcement, Calendar, Device, Family, NewsPage } from '@/api/types';
import {
  sampleAnnouncements,
  sampleCalendar,
  sampleChurchName,
  sampleDevices,
  sampleFamily,
  sampleNews,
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
}

export function liveData(api: MobileApi): ChurchData {
  return {
    churchName: async () => (await api.config()).church?.name ?? null,
    announcements: () => api.announcements(),
    news: (page = 1) => api.news(page),
    calendar: (days = 31) => api.calendar({ days }),
    family: () => api.family(),
    devices: () => api.devices(),
  };
}

export const previewData: ChurchData = {
  churchName: async () => sampleChurchName,
  announcements: async () => sampleAnnouncements,
  news: async () => ({ page: 1, pages: 1, articles: sampleNews }),
  calendar: async () => sampleCalendar(),
  family: async () => sampleFamily,
  devices: async () => sampleDevices,
};
