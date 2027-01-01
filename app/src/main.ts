import { RecitationPlayer, type AudioTrack } from './audio';
import { fitMushafFont } from './autofit';
import {
  forceExitApp,
  isDesktop,
  listFutureSoftFiles,
  onDesktopCloseRequested,
  pickSoundFolder,
  scanLocalReciters,
  setAutostart,
  setDailySchedule,
  toLocalAudioUrl,
  triggerSystemShutdown,
  type LocalReciter,
} from './platform';
import {
  defaultSettings,
  getWerdStatus,
  loadSettings,
  saveSettings,
  todayIso,
  type AppSettings,
  type LangCode,
} from './storage';

type SurahTuple = [number, string, string, number, number, number]; // [no, ar, en, count, makiah, page]
type AyahTuple = [number, number, number, number, string, string, string]; // [s, a, juz, page, uthmani, simple, index]

interface QuranData {
  surahs: SurahTuple[];
  ayat: AyahTuple[];
}

interface OnlineReciter {
  id: string;
  url: string;
  ar: string;
  en: string;
}

interface I18nBundle {
  dir: 'rtl' | 'ltr';
  strings: Record<string, string>;
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const BASMALAH_TASHKIL = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
const BASMALAH_PLAIN = 'بسم الله الرحمن الرحيم';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const isLinuxWebKit = isDesktop && /Linux/i.test(navigator.userAgent);
const useKfgqpcFont = !isLinuxWebKit;

let quran: QuranData;
let pagesMap = new Map<number, AyahTuple[]>();
let surahMap = new Map<number, SurahTuple>();
let onlineReciters: OnlineReciter[] = [];
let localReciters: LocalReciter[] = [];
let i18n: Record<LangCode, I18nBundle>;
let settings: AppSettings = loadSettings();

let currentPage = 1;
let startTimestamp = Date.now();
let qyamTimerId: number | null = null;
let qyamStart = 0;
let shutdownTimerId: number | null = null;
let shutdownStart = 0;
let shutdownMinutes = 0;

let player: RecitationPlayer;

function t(key: string): string {
  return i18n?.[settings.lang]?.strings?.[key] || i18n?.en?.strings?.[key] || key;
}

function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0
    ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function getActiveReciter(): { id: string; label: string; isOnline: boolean; local?: LocalReciter; url?: string } {
  const isRtl = i18n[settings.lang].dir === 'rtl';
  const loc = localReciters.find((r) => r.id === settings.reciterId);
  if (loc) return { id: loc.id, label: isRtl ? loc.ar : loc.en, isOnline: false, local: loc };
  const net = onlineReciters.find((r) => r.id === settings.reciterId) || onlineReciters[0];
  return {
    id: net.id,
    label: `${isRtl ? net.ar : net.en} (${t('fromInternet')})`,
    isOnline: true,
    url: net.url,
  };
}

function applyLanguage(): void {
  const bundle = i18n[settings.lang];
  document.documentElement.lang = settings.lang;
  document.documentElement.dir = bundle.dir;
  document.title = `${t('appTitle')} - ${t('ver')} 6.0`;

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n!;
    if (bundle.strings[key]) el.textContent = bundle.strings[key];
  });

  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
    btn.classList.toggle('active-lang', btn.dataset.lang === settings.lang);
  });

  populateSurahCombo();
  updateReaderLabel();
  updateElapsedLabel();
  syncReciteButtons(player.playing);
}

function applyVisualSettings(): void {
  document.documentElement.style.setProperty('--page-bg', settings.pageBgColor);
  document.documentElement.style.setProperty('--page-fg', settings.pageForeColor);
  $('mushaf-stage').classList.toggle('tile-mode', settings.tileBackground);
  ($('chk-repeat-page') as HTMLInputElement).checked = settings.repeatPage;
  ($('chk-continue-recite') as HTMLInputElement).checked = settings.continueRecite;
  ($('chk-without-tashkil') as HTMLInputElement).checked = settings.withoutTashkil;
  syncVolumeUI();
  updateWerdButton();
}

function syncVolumeUI(): void {
  const slider = $('audio-volume') as HTMLInputElement;
  const muted = settings.muted || settings.volume === 0;
  const vol = Math.round((muted ? 0 : settings.volume) * 100);
  slider.value = String(vol);
  $('vol-svg-on').toggleAttribute('hidden', muted);
  $('vol-svg-off').toggleAttribute('hidden', !muted);
  if (player) player.setVolume(settings.volume, settings.muted);
}

function updateWerdButton(): void {
  const btn = $('btn-mark-page');
  const status = getWerdStatus(settings.inDate);
  btn.classList.toggle('werd-today', status === 'today');
  btn.classList.toggle('werd-missed', status === 'missed');
}

function updateElapsedLabel(): void {
  const secs = Math.floor((Date.now() - startTimestamp) / 1000);
  const h = String(Math.floor(secs / 3600)).padStart(2, '0');
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  $('btn-elapsed').textContent = `${t('elapsedTime')} ${h}:${m}:${s}`;
}

function updateReaderLabel(): void {
  if (!onlineReciters.length) return;
  $('btn-reader-label').textContent = getActiveReciter().label;
}

function syncReciteButtons(playing: boolean): void {
  $('recite-svg-play').toggleAttribute('hidden', playing);
  $('recite-svg-stop').toggleAttribute('hidden', !playing);
  $('menu-recite-btn').textContent = playing ? t('stopReciting') : t('recite');
}

function populateStaticCombos(): void {
  const juzSel = $('sel-juz') as HTMLSelectElement;
  const pageSel = $('sel-page') as HTMLSelectElement;
  juzSel.innerHTML = '';
  for (let i = 1; i <= 30; i++) {
    juzSel.add(new Option(String(i), String(i)));
  }
  pageSel.innerHTML = '';
  for (let i = 1; i <= 604; i++) {
    pageSel.add(new Option(String(i), String(i)));
  }
}

function populateSurahCombo(): void {
  const sel = $('sel-surah') as HTMLSelectElement;
  const prev = sel.value;
  const isRtl = i18n[settings.lang].dir === 'rtl';
  sel.innerHTML = '';
  for (const s of quran.surahs) {
    const label = `${isRtl ? s[1] : s[2]} ${s[0]}`;
    sel.add(new Option(label, String(s[0])));
  }
  if (prev) sel.value = prev;
}

function populateAyahCombo(surahNo: number): void {
  const sel = $('sel-ayah') as HTMLSelectElement;
  const count = surahMap.get(surahNo)?.[3] ?? 1;
  if (Number(sel.dataset.surah) === surahNo) return;
  sel.dataset.surah = String(surahNo);
  sel.innerHTML = '';
  for (let i = 1; i <= count; i++) {
    sel.add(new Option(String(i), String(i)));
  }
}

function highlightAyah(surah: number, ayah: number): void {
  const content = $('page-content');
  content.querySelectorAll('.active-ayah').forEach((el) => el.classList.remove('active-ayah'));
  if (!settings.selectCurrentAyah || surah <= 0) return;
  const target = content.querySelector<HTMLElement>(`[data-surah="${surah}"][data-ayah="${ayah}"]`);
  if (target) {
    target.classList.add('active-ayah');
    target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

async function buildPagePlaylist(pageNo: number): Promise<AudioTrack[]> {
  const ayat = pagesMap.get(pageNo) || [];
  const reciter = getActiveReciter();

  // Legacy FutureSoft page-chunked MP3s (P<page>_1..4.mp3)
  if (!reciter.isOnline && reciter.local?.format === 'futuresoft') {
    const files = await listFutureSoftFiles(reciter.local.dirPath, pageNo);
    return files.map((f) => ({ url: toLocalAudioUrl(f), surah: 0, ayah: 0 }));
  }

  const tracks: AudioTrack[] = [];
  for (const row of ayat) {
    const [s, a] = row;
    if (a === 1 && s !== 1 && s !== 9) {
      // EveryAyah streams Basmalah as 001001.mp3 (SSS000.mp3 only exists in some local packs)
      const code = reciter.isOnline ? '001001.mp3' : `${pad3(s)}000.mp3`;
      const url = reciter.isOnline
        ? `${reciter.url}${code}`
        : toLocalAudioUrl(`${reciter.local!.dirPath}/${code}`);
      tracks.push({ url, surah: s, ayah: 0 });
    }
    const code = `${pad3(s)}${pad3(a)}.mp3`;
    const url = reciter.isOnline
      ? `${reciter.url}${code}`
      : toLocalAudioUrl(`${reciter.local!.dirPath}/${code}`);
    tracks.push({ url, surah: s, ayah: a });
  }
  return tracks;
}

async function loadPage(pageNo: number, autoPlayIfActive = false): Promise<void> {
  const wasPlaying = player.playing;
  if (wasPlaying) player.stop();

  currentPage = Math.max(1, Math.min(604, pageNo));
  if (settings.lastPage !== currentPage) {
    settings.lastPage = currentPage;
    saveSettings(settings);
  }
  const ayat = pagesMap.get(currentPage) || [];
  const content = $('page-content');
  const frag = document.createDocumentFragment();

  let firstJuz = 1;
  let firstSurah = 1;
  let firstAyah = 1;
  let trackIdx = 0;

  ayat.forEach((row, idx) => {
    const [s, a, juz, , uthmani, simple, plain] = row;
    if (idx === 0) {
      firstJuz = juz;
      firstSurah = s;
      firstAyah = a;
    }

    if (a === 1) {
      const sName = surahMap.get(s)?.[1] ?? '';
      const header = document.createElement('span');
      header.className = 'surah-banner';
      header.textContent = `(سورة ${sName})`;
      frag.appendChild(header);

      if (s !== 1 && s !== 9) {
        const besm = document.createElement('span');
        besm.className = 'ayah-span basmalah-line';
        besm.dataset.surah = String(s);
        besm.dataset.ayah = '0';
        besm.dataset.trackIndex = String(trackIdx++);
        besm.textContent = settings.withoutTashkil ? BASMALAH_PLAIN : BASMALAH_TASHKIL;
        frag.appendChild(besm);
      }
    }

    const span = document.createElement('span');
    span.className = 'ayah-span';
    span.dataset.surah = String(s);
    span.dataset.ayah = String(a);
    span.dataset.trackIndex = String(trackIdx++);

    const rawText = settings.withoutTashkil ? plain : settings.othmaniText ? uthmani : simple;
    // KFGQPC UthmanicHafs_V22 (Web + Windows) maps Uthmani silent zero to U+06E0 and draws rosettes around plain digits
    const useKfgqpc = useKfgqpcFont && settings.othmaniText && !settings.withoutTashkil;
    const text = useKfgqpc ? rawText.replaceAll('\u06DF', '\u06E0') : rawText;
    span.append(text, ' ');

    const num = document.createElement('span');
    num.className = 'ayah-num';
    num.textContent = useKfgqpc ? toArabicDigits(a) : `\u06DD${toArabicDigits(a)}`;
    span.appendChild(num);

    frag.appendChild(span);
    frag.append(' ');
  });

  content.classList.toggle('simple-script', !settings.othmaniText || settings.withoutTashkil);
  content.replaceChildren(frag);
  fitMushafFont($('page-viewport'), content, settings.autoSizeFont, settings.manualFontSize);

  // Sync top combos to the opening surah/ayah of the current page
  ($('sel-page') as HTMLSelectElement).value = String(currentPage);
  ($('sel-juz') as HTMLSelectElement).value = String(firstJuz);
  ($('sel-surah') as HTMLSelectElement).value = String(firstSurah);
  populateAyahCombo(firstSurah);
  ($('sel-ayah') as HTMLSelectElement).value = String(firstAyah);

  const tracks = await buildPagePlaylist(currentPage);
  player.setPlaylist(tracks);
  if (wasPlaying || autoPlayIfActive) {
    player.play(0);
  }
}

function markCurrentPageRead(): void {
  settings.inPage = currentPage;
  settings.inDate = todayIso();
  saveSettings(settings);
  updateWerdButton();
}

function toggleQyamTimer(): void {
  if (qyamTimerId !== null) {
    cancelQyamTimer();
    return;
  }
  cancelShutdownTimer();
  if (player.playing) player.stop();

  qyamStart = Date.now();
  const pb = $('timer-pb') as HTMLProgressElement;
  pb.hidden = false;
  pb.value = 0;
  $('menu-qyam-btn').textContent = t('offQyam');

  qyamTimerId = window.setInterval(() => {
    const totalMs = settings.taraweehPeriod * 60 * 1000;
    const elapsed = Date.now() - qyamStart;
    if (elapsed >= totalMs) {
      cancelQyamTimer();
      if (currentPage < 604) void loadPage(currentPage + 1);
    } else {
      pb.value = Math.min(100, (elapsed / totalMs) * 100);
    }
  }, 500);
}

function cancelQyamTimer(): void {
  if (qyamTimerId !== null) {
    clearInterval(qyamTimerId);
    qyamTimerId = null;
  }
  ($('timer-pb') as HTMLProgressElement).hidden = true;
  $('menu-qyam-btn').textContent = t('qyam');
}

function startShutdownTimer(): void {
  const input = window.prompt(t('turnOffMsg'), '30');
  if (!input) {
    cancelShutdownTimer();
    return;
  }
  const mins = Number.parseInt(input, 10);
  if (Number.isNaN(mins) || mins < 0) {
    cancelShutdownTimer();
    return;
  }
  cancelQyamTimer();
  shutdownMinutes = mins;
  shutdownStart = Date.now();
  const pb = $('timer-pb') as HTMLProgressElement;
  pb.hidden = false;
  pb.value = 0;

  if (mins === 0) {
    void triggerSystemShutdown();
    return;
  }

  shutdownTimerId = window.setInterval(() => {
    const totalMs = shutdownMinutes * 60 * 1000;
    const elapsed = Date.now() - shutdownStart;
    if (elapsed >= totalMs) {
      cancelShutdownTimer();
      void triggerSystemShutdown();
    } else {
      pb.value = Math.min(100, (elapsed / totalMs) * 100);
    }
  }, 500);
}

function cancelShutdownTimer(): void {
  if (shutdownTimerId !== null) {
    clearInterval(shutdownTimerId);
    shutdownTimerId = null;
  }
  ($('timer-pb') as HTMLProgressElement).hidden = true;
}

function runSearch(query: string): void {
  const q = query.trim();
  if (!q) return;
  const isRtl = i18n[settings.lang].dir === 'rtl';
  const matches = quran.ayat.filter((row) => row[6].includes(q));

  $('search-count-label').textContent = `${t('resultsCount')}: ${matches.length}`;
  const tbody = $('search-results-body');
  tbody.innerHTML = '';

  if (matches.length === 0) {
    $('search-drawer').hidden = true;
    window.alert(`${t('resultsCount')}: 0`);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const row of matches.slice(0, 300)) {
    const [s, a, , page, , , plain] = row;
    const surah = surahMap.get(s);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${isRtl ? surah?.[1] : surah?.[2]}</td><td>${a}</td><td>${page}</td><td dir="rtl">${plain.slice(0, 80)}</td>`;
    tr.addEventListener('click', async () => {
      await loadPage(page);
      highlightAyah(s, a);
    });
    frag.appendChild(tr);
  }
  tbody.appendChild(frag);
  $('search-drawer').hidden = false;
  fitMushafFont($('page-viewport'), $('page-content'), settings.autoSizeFont, settings.manualFontSize);
}

function openRecitersDialog(): void {
  const list = $('reciters-list');
  const isRtl = i18n[settings.lang].dir === 'rtl';
  list.innerHTML = '';

  const addBtn = (id: string, label: string) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'reciter-option' + (settings.reciterId === id ? ' selected' : '');
    btn.textContent = label;
    btn.addEventListener('click', async () => {
      settings.reciterId = id;
      saveSettings(settings);
      updateReaderLabel();
      const wasPlaying = player.playing;
      player.stop();
      const tracks = await buildPagePlaylist(currentPage);
      player.setPlaylist(tracks);
      if (wasPlaying) player.play(0);
      ($('dlg-reciters') as HTMLDialogElement).close();
    });
    list.appendChild(btn);
  };

  for (const loc of localReciters) {
    addBtn(loc.id, isRtl ? loc.ar : loc.en);
  }
  if (localReciters.length > 0 && onlineReciters.length > 0) {
    const hr = document.createElement('hr');
    hr.className = 'reciter-divider';
    list.appendChild(hr);
  }
  for (const net of onlineReciters) {
    addBtn(net.id, `${isRtl ? net.ar : net.en} (${t('fromInternet')})`);
  }

  ($('dlg-reciters') as HTMLDialogElement).showModal();
}

function openOptionsDialog(): void {
  ($('opt-startup') as HTMLInputElement).checked = settings.startWithWindows;
  ($('opt-daily-enabled') as HTMLInputElement).checked = settings.dailyReminderEnabled;
  ($('opt-daily-time') as HTMLInputElement).value = settings.dailyReminderTime;
  ($('opt-autosize') as HTMLInputElement).checked = settings.autoSizeFont;
  ($('opt-othmani') as HTMLInputElement).checked = settings.othmaniText;
  ($('opt-select-ayah') as HTMLInputElement).checked = settings.selectCurrentAyah;
  ($('opt-tile-bg') as HTMLInputElement).checked = settings.tileBackground;
  ($('opt-qyam-mins') as HTMLInputElement).value = String(settings.taraweehPeriod);
  ($('opt-bg-color') as HTMLInputElement).value = settings.pageBgColor;
  ($('opt-text-color') as HTMLInputElement).value = settings.pageForeColor;
  ($('opt-font-size') as HTMLInputElement).value = String(settings.manualFontSize);
  ($('opt-sound-folder') as HTMLInputElement).value = settings.soundFolder;
  ($('dlg-options') as HTMLDialogElement).showModal();
}

function closeAllMenus(): void {
  document.querySelectorAll('.menu-item.open').forEach((el) => el.classList.remove('open'));
}

function wireEvents(): void {
  // Top menu dropdowns
  document.querySelectorAll<HTMLButtonElement>('.menu-trigger').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const parent = trigger.parentElement!;
      const wasOpen = parent.classList.contains('open');
      closeAllMenus();
      if (!wasOpen) parent.classList.add('open');
    });
  });
  document.addEventListener('click', closeAllMenus);

  // Menu actions
  document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeAllMenus();
      switch (btn.dataset.action) {
        case 'prev-page':
          if (currentPage > 1) void loadPage(currentPage - 1);
          break;
        case 'next-page':
          if (currentPage < 604) void loadPage(currentPage + 1);
          break;
        case 'goto-page': {
          const val = window.prompt(t('enterPageNumber'), String(currentPage));
          const p = Number.parseInt(val || '', 10);
          if (p >= 1 && p <= 604) void loadPage(p);
          break;
        }
        case 'goto-juz': {
          const val = window.prompt(t('enterPartNumber'), '1');
          const j = Number.parseInt(val || '', 10);
          if (j >= 1 && j <= 30) {
            const found = quran.ayat.find((r) => r[2] === j);
            if (found) void loadPage(found[3]);
          }
          break;
        }
        case 'goto-ayah': {
          const s = Number(($('sel-surah') as HTMLSelectElement).value);
          const val = window.prompt(t('enterVerseNumber'), '1');
          const a = Number.parseInt(val || '', 10);
          const found = quran.ayat.find((r) => r[0] === s && r[1] === a);
          if (found) {
            void loadPage(found[3]).then(() => highlightAyah(s, a));
          }
          break;
        }
        case 'saved-pos':
          void loadPage(settings.inPage >= 604 ? 1 : settings.inPage + 1);
          break;
        case 'open-search':
          ($('dlg-search') as HTMLDialogElement).showModal();
          ($('inp-search') as HTMLInputElement).focus();
          break;
        case 'toggle-recite':
          if (player.playing) player.stop();
          else player.play(0);
          break;
        case 'open-reciters':
          openRecitersDialog();
          break;
        case 'copy-selection': {
          const sel = window.getSelection()?.toString();
          if (sel) void navigator.clipboard?.writeText(sel);
          break;
        }
        case 'toggle-qyam':
          toggleQyamTimer();
          break;
        case 'open-shutdown':
          startShutdownTimer();
          break;
        case 'open-options':
          openOptionsDialog();
          break;
        case 'open-website':
          window.open('https://mohaffez.com', '_blank', 'noopener');
          break;
        case 'open-about':
          ($('dlg-about') as HTMLDialogElement).showModal();
          break;
        case 'exit-app':
          handleCloseRequest();
          break;
      }
    });
  });

  // Language switcher (instant live switch — no restart needed!)
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      settings.lang = btn.dataset.lang as LangCode;
      saveSettings(settings);
      applyLanguage();
      closeAllMenus();
    });
  });

  // Checkboxes in Options menu
  $('chk-repeat-page').addEventListener('change', (e) => {
    settings.repeatPage = (e.target as HTMLInputElement).checked;
    if (settings.repeatPage) settings.continueRecite = false;
    saveSettings(settings);
    applyVisualSettings();
  });
  $('chk-continue-recite').addEventListener('change', (e) => {
    settings.continueRecite = (e.target as HTMLInputElement).checked;
    if (settings.continueRecite) settings.repeatPage = false;
    saveSettings(settings);
    applyVisualSettings();
  });
  $('chk-without-tashkil').addEventListener('change', (e) => {
    settings.withoutTashkil = (e.target as HTMLInputElement).checked;
    saveSettings(settings);
    void loadPage(currentPage);
  });

  // Top navigation combos
  $('sel-surah').addEventListener('change', (e) => {
    const s = Number((e.target as HTMLSelectElement).value);
    const page = surahMap.get(s)?.[5] ?? 1;
    void loadPage(page).then(() => {
      ($('sel-surah') as HTMLSelectElement).value = String(s);
      populateAyahCombo(s);
      ($('sel-ayah') as HTMLSelectElement).value = '1';
    });
  });
  $('sel-ayah').addEventListener('change', (e) => {
    const s = Number(($('sel-surah') as HTMLSelectElement).value);
    const a = Number((e.target as HTMLSelectElement).value);
    const found = quran.ayat.find((r) => r[0] === s && r[1] === a);
    if (found) void loadPage(found[3]).then(() => highlightAyah(s, a));
  });
  $('sel-juz').addEventListener('change', (e) => {
    const j = Number((e.target as HTMLSelectElement).value);
    const found = quran.ayat.find((r) => r[2] === j);
    if (found) void loadPage(found[3]);
  });
  $('sel-page').addEventListener('change', (e) => {
    void loadPage(Number((e.target as HTMLSelectElement).value));
  });

  // Bottom toolbar buttons
  $('btn-prev').addEventListener('click', () => {
    if (currentPage > 1) void loadPage(currentPage - 1);
  });
  $('btn-next').addEventListener('click', () => {
    if (currentPage < 604) void loadPage(currentPage + 1);
  });
  $('btn-recite').addEventListener('click', () => {
    if (player.playing) player.stop();
    else player.play(0);
  });
  $('btn-search').addEventListener('click', () => {
    ($('dlg-search') as HTMLDialogElement).showModal();
    ($('inp-search') as HTMLInputElement).focus();
  });
  $('btn-mark-page').addEventListener('click', () => {
    markCurrentPageRead();
    if (isDesktop && window.confirm(t('closeMsg'))) {
      void forceExitApp();
    }
  });
  $('btn-elapsed').addEventListener('click', () => {
    startTimestamp = Date.now();
    updateElapsedLabel();
  });
  $('timer-pb').addEventListener('click', () => {
    cancelQyamTimer();
    cancelShutdownTimer();
  });

  // Audio bar controls
  $('audio-seek').addEventListener('input', (e) => {
    player.seekPercent(Number((e.target as HTMLInputElement).value));
  });
  $('audio-volume').addEventListener('input', (e) => {
    const val = Number((e.target as HTMLInputElement).value) / 100;
    settings.volume = val;
    settings.muted = val === 0;
    saveSettings(settings);
    syncVolumeUI();
  });
  $('btn-audio-mute').addEventListener('click', () => {
    settings.muted = !settings.muted;
    if (!settings.muted && settings.volume === 0) settings.volume = 0.7;
    saveSettings(settings);
    syncVolumeUI();
  });
  $('btn-reader-label').addEventListener('click', openRecitersDialog);

  // Triple-click ayah: prevent browser from selecting the whole page, select only that ayah, and jump audio
  $('page-content').addEventListener('mousedown', (e) => {
    if (e.detail >= 3) e.preventDefault();
  });
  $('page-content').addEventListener('click', (e) => {
    if (e.detail < 3) return;
    const span = (e.target as HTMLElement).closest<HTMLElement>('.ayah-span');
    if (!span) return;
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    const trackIdx = Number(span.dataset.trackIndex);
    highlightAyah(Number(span.dataset.surah), Number(span.dataset.ayah));
    if (!Number.isNaN(trackIdx)) {
      player.play(trackIdx);
    }
  });

  // Search form & drawer close
  $('form-search').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = ($('inp-search') as HTMLInputElement).value;
    ($('dlg-search') as HTMLDialogElement).close();
    runSearch(q);
  });
  $('btn-close-search').addEventListener('click', () => {
    $('search-drawer').hidden = true;
    fitMushafFont($('page-viewport'), $('page-content'), settings.autoSizeFont, settings.manualFontSize);
  });

  // Options modal submit + folder picker + reset
  $('form-options').addEventListener('submit', async (e) => {
    e.preventDefault();
    settings.startWithWindows = ($('opt-startup') as HTMLInputElement).checked;
    settings.dailyReminderEnabled = ($('opt-daily-enabled') as HTMLInputElement).checked;
    settings.dailyReminderTime = ($('opt-daily-time') as HTMLInputElement).value || '07:00';
    settings.autoSizeFont = ($('opt-autosize') as HTMLInputElement).checked;
    settings.othmaniText = ($('opt-othmani') as HTMLInputElement).checked;
    settings.selectCurrentAyah = ($('opt-select-ayah') as HTMLInputElement).checked;
    settings.tileBackground = ($('opt-tile-bg') as HTMLInputElement).checked;
    settings.taraweehPeriod = Math.max(1, Number(($('opt-qyam-mins') as HTMLInputElement).value) || 3);
    settings.pageBgColor = ($('opt-bg-color') as HTMLInputElement).value;
    settings.pageForeColor = ($('opt-text-color') as HTMLInputElement).value;
    settings.manualFontSize = Math.max(14, Number(($('opt-font-size') as HTMLInputElement).value) || 28);
    settings.soundFolder = ($('opt-sound-folder') as HTMLInputElement).value;
    saveSettings(settings);

    await setAutostart(settings.startWithWindows);
    await setDailySchedule(settings.dailyReminderEnabled, settings.dailyReminderTime);
    localReciters = await scanLocalReciters(settings.soundFolder);
    applyVisualSettings();
    updateReaderLabel();
    await loadPage(currentPage);
    ($('dlg-options') as HTMLDialogElement).close();
  });

  $('btn-pick-folder').addEventListener('click', async () => {
    const dir = await pickSoundFolder();
    if (dir) ($('opt-sound-folder') as HTMLInputElement).value = dir;
  });
  $('btn-clear-folder').addEventListener('click', () => {
    ($('opt-sound-folder') as HTMLInputElement).value = '';
  });
  $('btn-reset-options').addEventListener('click', async () => {
    if (!window.confirm(t('resetMsg'))) return;
    const keepPage = settings.inPage;
    const keepDate = settings.inDate;
    settings = { ...defaultSettings(), inPage: keepPage, inDate: keepDate };
    saveSettings(settings);
    applyVisualSettings();
    applyLanguage();
    await loadPage(currentPage);
    ($('dlg-options') as HTMLDialogElement).close();
  });

  // Generic modal close buttons + backdrop light-dismiss
  document.querySelectorAll<HTMLButtonElement>('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ($(btn.dataset.close!) as HTMLDialogElement).close();
    });
  });
  document.querySelectorAll<HTMLDialogElement>('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // Werd alarm dialog buttons
  $('btn-werd-read').addEventListener('click', () => {
    ($('dlg-werd-alarm') as HTMLDialogElement).close();
    void loadPage(settings.inPage >= 604 ? 1 : settings.inPage + 1);
  });
  $('btn-werd-exit').addEventListener('click', () => {
    settings.alertedDate = todayIso();
    saveSettings(settings);
    ($('dlg-werd-alarm') as HTMLDialogElement).close();
    void forceExitApp();
  });

  // Classic keyboard shortcuts (Space/J next, Backspace/S prev, F3 search, etc.)
  document.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'SELECT' || active.tagName === 'TEXTAREA')) {
      return;
    }
    if (e.key === 'F3') {
      e.preventDefault();
      ($('dlg-search') as HTMLDialogElement).showModal();
      ($('inp-search') as HTMLInputElement).focus();
      return;
    }
    if (e.key === ' ' || e.key === 'ArrowLeft' || e.code === 'KeyJ') {
      e.preventDefault();
      if (currentPage < 604) void loadPage(currentPage + 1);
    } else if (e.key === 'Backspace' || e.key === 'ArrowRight' || e.code === 'KeyS') {
      e.preventDefault();
      if (currentPage > 1) void loadPage(currentPage - 1);
    } else if (e.code === 'Comma' || (e.ctrlKey && e.code === 'KeyR')) {
      e.preventDefault();
      if (player.playing) player.stop();
      else player.play(0);
    } else if (e.code === 'KeyW') {
      const val = window.prompt(t('enterPageNumber'), String(currentPage));
      const p = Number.parseInt(val || '', 10);
      if (p >= 1 && p <= 604) void loadPage(p);
    }
  });

  // Refit Mushaf font on resize
  new ResizeObserver(() => {
    fitMushafFont($('page-viewport'), $('page-content'), settings.autoSizeFont, settings.manualFontSize);
  }).observe($('page-viewport'));
}

function handleCloseRequest(): void {
  const today = todayIso();
  if (settings.inDate !== today && settings.alertedDate !== today) {
    ($('dlg-werd-alarm') as HTMLDialogElement).showModal();
  } else {
    void forceExitApp();
  }
}

async function bootstrap(): Promise<void> {
  if (isDesktop) {
    document.body.classList.add('is-desktop');
    if (isLinuxWebKit) document.body.classList.add('is-linux-webkit');
  } else if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const [quranRes, recitersRes, i18nRes] = await Promise.all([
    fetch('./data/quran.json'),
    fetch('./data/reciters.json'),
    fetch('./data/i18n.json'),
  ]);
  quran = (await quranRes.json()) as QuranData;
  onlineReciters = (await recitersRes.json()) as OnlineReciter[];
  i18n = (await i18nRes.json()) as Record<LangCode, I18nBundle>;

  // Build O(1) lookup indices for 114 surahs and 604 pages
  for (const s of quran.surahs) surahMap.set(s[0], s);
  for (const a of quran.ayat) {
    const list = pagesMap.get(a[3]) || [];
    list.push(a);
    pagesMap.set(a[3], list);
  }

  player = new RecitationPlayer({
    onStateChange: (playing) => syncReciteButtons(playing),
    onTrackChange: (track) => {
      if (track) highlightAyah(track.surah, track.ayah);
      else highlightAyah(0, 0);
    },
    onTimeUpdate: (cur, dur) => {
      $('audio-time').textContent = formatClock(cur);
      if (dur > 0) ($('audio-seek') as HTMLInputElement).value = String((cur / dur) * 100);
    },
    onPlaylistEnded: () => {
      if (settings.repeatPage) {
        window.setTimeout(() => player.play(0), 400);
      } else if (settings.continueRecite && currentPage < 604) {
        window.setTimeout(() => void loadPage(currentPage + 1, true), 400);
      }
    },
    onError: () => {
      window.alert(t('pageAudioMissing'));
    },
  });

  if (isDesktop) {
    localReciters = await scanLocalReciters(settings.soundFolder);
    await setAutostart(settings.startWithWindows);
    await onDesktopCloseRequested(handleCloseRequest);
  }

  populateStaticCombos();
  applyVisualSettings();
  applyLanguage();
  wireEvents();

  // Support deep links from the website (e.g. /app/?page=528&surah=54&ayah=17&autoplay=1)
  const params = new URLSearchParams(window.location.search);
  const queryPage = Number.parseInt(params.get('page') || '', 10);
  const querySurah = Number.parseInt(params.get('surah') || '', 10);
  const queryAyah = Number.parseInt(params.get('ayah') || '', 10);
  const autoPlay = params.get('autoplay') === '1';

  // Restore last visited page (falls back to next daily Werd page on first run)
  const startPage = queryPage >= 1 && queryPage <= 604
    ? queryPage
    : settings.lastPage >= 1 && settings.lastPage <= 604
      ? settings.lastPage
      : settings.inPage >= 604 ? 1 : settings.inPage + 1;
  await loadPage(startPage);

  if (querySurah > 0 && queryAyah > 0) {
    const target = document.querySelector<HTMLElement>(
      `.ayah-span[data-surah="${querySurah}"][data-ayah="${queryAyah}"]`,
    );
    const trackIdx = target ? Number(target.dataset.trackIndex) : 0;
    highlightAyah(querySurah, queryAyah);
    if (autoPlay) player.play(Number.isNaN(trackIdx) ? 0 : trackIdx);
  } else if (autoPlay) {
    player.play(0);
  }

  window.setInterval(updateElapsedLabel, 1000);
}

void bootstrap();
