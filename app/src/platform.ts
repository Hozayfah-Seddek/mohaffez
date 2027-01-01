/** Platform bridge separating browser capabilities from Tauri v2 desktop commands. */

export interface LocalReciter {
  id: string;
  ar: string;
  en: string;
  format: 'vbv-local' | 'futuresoft';
  dirPath: string;
}

interface TauriGlobal {
  core: {
    invoke<T = unknown>(cmd: string, args?: Record<string, unknown>): Promise<T>;
    convertFileSrc(filePath: string, protocol?: string): string;
  };
  event: {
    listen<T = unknown>(event: string, handler: (e: { payload: T }) => void): Promise<() => void>;
  };
}

declare global {
  interface Window {
    __TAURI__?: TauriGlobal;
  }
}

export const isDesktop = Boolean(window.__TAURI__?.core?.invoke);

export async function setAutostart(enabled: boolean): Promise<void> {
  if (!isDesktop) return;
  await window.__TAURI__!.core.invoke('set_autostart', { enabled }).catch(() => {});
}

export async function setDailySchedule(enabled: boolean, time: string): Promise<void> {
  if (!isDesktop) return;
  await window.__TAURI__!.core.invoke('set_daily_schedule', { enabled, time }).catch(() => {});
}

export async function pickSoundFolder(): Promise<string | null> {
  if (!isDesktop) return null;
  return window.__TAURI__!.core.invoke<string | null>('pick_sound_folder').catch(() => null);
}

export async function scanLocalReciters(folder: string): Promise<LocalReciter[]> {
  if (!isDesktop || !folder) return [];
  return window.__TAURI__!.core.invoke<LocalReciter[]>('scan_local_reciters', { folder }).catch(() => []);
}

export async function listFutureSoftFiles(dirPath: string, pageNo: number): Promise<string[]> {
  if (!isDesktop) return [];
  return window.__TAURI__!.core.invoke<string[]>('list_futuresoft_files', { dirPath, pageNo }).catch(() => []);
}

export function toLocalAudioUrl(filePath: string): string {
  if (!isDesktop) return filePath;
  return window.__TAURI__!.core.convertFileSrc(filePath);
}

export async function triggerSystemShutdown(): Promise<void> {
  if (!isDesktop) return;
  await window.__TAURI__!.core.invoke('shutdown_system').catch(() => {});
}

export async function forceExitApp(): Promise<void> {
  if (!isDesktop) return;
  await window.__TAURI__!.core.invoke('force_exit').catch(() => {});
}

export async function onDesktopCloseRequested(handler: () => void): Promise<void> {
  if (!isDesktop) return;
  await window.__TAURI__!.event.listen('mohaffez://close-requested', handler).catch(() => {});
}
