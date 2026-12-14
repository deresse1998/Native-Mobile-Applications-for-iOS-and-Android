// Colors from the approved M2 wireframes (CHMS brand blue). Contrast checked for 4.5:1 text.
export const colors = {
  brand: '#2753c4',
  brandPressed: '#1d3f96',
  brandSoft: '#eef2fb',
  onBrand: '#ffffff',
  onBrandMuted: '#eef2ff',
  ink: '#1b2233',
  muted: '#4a5470',
  tabInactive: '#5b6275',
  line: '#e1e5ee',
  field: '#c4cad8',
  surface: '#ffffff',
  background: '#f5f7fb',
  danger: '#a1261b',
} as const;

export const radius = { field: 12, card: 14, hero: 16 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;
