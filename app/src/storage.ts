/** Persistent user settings and daily Werd progress stored in localStorage. */

export type LangCode = 'ar' | 'en' | 'de' | 'it' | 'ur';

export interface AppSettings {
  inPage: number; // Last completed Werd page (0..603)
  lastPage: number; // Last visited page (1..604) restored on launch
  inDate: string; // YYYY-MM-DD of last completed Werd
  alertedDate: string; // YYYY-MM-DD user dismissed Werd close alarm
  lang: LangCode;
  reciterId: string;
  soundFolder: string; // Desktop-only custom offline recitations folder
  taraweehPeriod: number; // Minutes per page in Qiyam/Taraweeh mode
  pageBgColor: string;
  pageForeColor: string;
  manualFontSize: number;
  autoSizeFont: boolean;
  othmaniText: boolean;
  withoutTashkil: boolean;
  selectCurrentAyah: boolean;
  tileBackground: boolean;
  repeatPage: boolean;
  continueRecite: boolean;
  startWithWindows: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // HH:MM (24-hour)
  volume: number; // 0..1
  muted: boolean;
}

const STORAGE_KEY = 'mohaffez.settings.v6.2';
const LEGACY_KEYS = ['mohaffez.settings.v6.1', 'mohaffez.settings.v6'];

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function defaultSettings(): AppSettings {
  return {
    inPage: 0,
    lastPage: 1,
    inDate: '',
    alertedDate: '',
    lang: 'ar',
    reciterId: 'https://everyayah.com/data/Ghamadi_40kbps/',
    soundFolder: '',
    taraweehPeriod: 3,
    pageBgColor: '#faf5e4',
    pageForeColor: '#000000',
    manualFontSize: 28,
    autoSizeFont: true,
    othmaniText: true,
    withoutTashkil: false,
    selectCurrentAyah: true,
    tileBackground: false,
    repeatPage: false,
    continueRecite: true,
    startWithWindows: true,
    dailyReminderEnabled: false,
    dailyReminderTime: '07:00',
    volume: 1,
    muted: false,
  };
}

export function loadSettings(): AppSettings {
  const base = defaultSettings();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...base, ...(JSON.parse(raw) as Partial<AppSettings>) };
    }
    // Migrate page progress & language while adopting Uthmani KFGQPC v22 default
    for (const key of LEGACY_KEYS) {
      const oldRaw = localStorage.getItem(key);
      if (oldRaw) {
        const old = JSON.parse(oldRaw) as Partial<AppSettings>;
        const migrated: AppSettings = {
          ...base,
          inPage: old.inPage ?? base.inPage,
          lastPage: old.lastPage ?? base.lastPage,
          inDate: old.inDate ?? base.inDate,
          lang: old.lang ?? base.lang,
          reciterId: old.reciterId ?? base.reciterId,
          volume: old.volume ?? base.volume,
          muted: old.muted ?? base.muted,
        };
        saveSettings(migrated);
        return migrated;
      }
    }
    return base;
  } catch {
    return base;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

/** Returns Werd button visual state matching classic Mohaffez colour rules. */
export function getWerdStatus(inDate: string): 'today' | 'missed' | 'pending' {
  if (!inDate) return 'pending';
  const today = todayIso();
  if (inDate === today) return 'today';
  if (inDate < yesterdayIso()) return 'missed';
  return 'pending';
}
