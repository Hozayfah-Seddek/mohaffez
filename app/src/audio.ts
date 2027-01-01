/** Verse-synced HTML5 Audio playlist engine for online HTTPS and local offline recitations. */

export interface AudioTrack {
  url: string;
  surah: number;
  ayah: number; // 0 = Basmalah
}

export interface AudioCallbacks {
  onStateChange: (playing: boolean, paused: boolean) => void;
  onTrackChange: (track: AudioTrack | null, index: number) => void;
  onTimeUpdate: (current: number, duration: number) => void;
  onPlaylistEnded: () => void;
  onError: (url: string) => void;
}

export class RecitationPlayer {
  private audio = new Audio();
  private tracks: AudioTrack[] = [];
  private index = 0;
  private isPlaying = false;
  private callbacks: AudioCallbacks;

  constructor(callbacks: AudioCallbacks) {
    this.callbacks = callbacks;
    this.audio.preload = 'auto';

    this.audio.addEventListener('ended', () => {
      if (!this.isPlaying) return;
      if (this.index + 1 < this.tracks.length) {
        this.playIndex(this.index + 1);
      } else {
        this.isPlaying = false;
        this.callbacks.onStateChange(false, false);
        this.callbacks.onTrackChange(null, -1);
        this.callbacks.onPlaylistEnded();
      }
    });

    this.audio.addEventListener('timeupdate', () => {
      this.callbacks.onTimeUpdate(this.audio.currentTime || 0, this.audio.duration || 0);
    });

    this.audio.addEventListener('error', () => {
      if (!this.isPlaying) return;
      const cur = this.tracks[this.index];
      // If an optional Basmalah file (ayah === 0) is missing locally, skip straight to ayah 1
      if (cur?.ayah === 0 && this.index + 1 < this.tracks.length) {
        this.playIndex(this.index + 1);
        return;
      }
      const failedUrl = cur?.url || '';
      this.stop();
      this.callbacks.onError(failedUrl);
    });
  }

  get playing(): boolean {
    return this.isPlaying;
  }

  get paused(): boolean {
    return this.isPlaying && this.audio.paused;
  }

  setPlaylist(tracks: AudioTrack[]): void {
    this.tracks = tracks;
    this.index = 0;
  }

  play(startIndex = 0): void {
    if (this.tracks.length === 0) return;
    this.isPlaying = true;
    this.playIndex(Math.max(0, Math.min(startIndex, this.tracks.length - 1)));
  }

  togglePause(): void {
    if (!this.isPlaying) {
      this.play(0);
      return;
    }
    if (this.audio.paused) {
      this.audio.play().catch(() => {});
      this.callbacks.onStateChange(true, false);
    } else {
      this.audio.pause();
      this.callbacks.onStateChange(true, true);
    }
  }

  playIndex(idx: number): void {
    if (idx < 0 || idx >= this.tracks.length) return;
    this.index = idx;
    const track = this.tracks[idx];
    this.audio.src = track.url;
    this.audio.play().catch(() => {});
    this.callbacks.onStateChange(true, false);
    this.callbacks.onTrackChange(track, idx);
  }

  seekPercent(pct: number): void {
    if (!this.audio.duration || Number.isNaN(this.audio.duration)) return;
    this.audio.currentTime = (pct / 100) * this.audio.duration;
  }

  /** Apply volume (0..1) and mute state to the underlying audio element. */
  setVolume(volume: number, muted: boolean): void {
    this.audio.volume = Math.max(0, Math.min(1, volume));
    this.audio.muted = muted;
  }

  stop(): void {
    this.isPlaying = false;
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.callbacks.onStateChange(false, false);
    this.callbacks.onTrackChange(null, -1);
    this.callbacks.onTimeUpdate(0, 0);
  }
}
