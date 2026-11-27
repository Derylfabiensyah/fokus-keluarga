'use client';

const MUTE_KEY = 'fokus_chime_muted';
let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

export function getChimeMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setChimeMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    window.dispatchEvent(new Event('fokus-chime-change'));
  } catch {
    // Ignore storage quota / private mode errors.
  }
}

export function subscribeChimeMuted(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('fokus-chime-change', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('fokus-chime-change', callback);
    window.removeEventListener('storage', callback);
  };
}

/**
 * Unlocks Web Audio on user interaction (e.g. clicking "Mulai Fokus").
 */
export function unlockChimeAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

/**
 * Plays a gentle <= 1s wooden/marimba-like completion chime unless muted.
 */
export function playCompletionChime(): void {
  if (getChimeMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    // Soft C5 -> E5 -> G5 marimba arpeggio finishing within ~0.95s
    const notes = [
      { freq: 523.25, offset: 0, peak: 0.14 },
      { freq: 659.25, offset: 0.11, peak: 0.12 },
      { freq: 783.99, offset: 0.22, peak: 0.14 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.offset);

      gain.gain.setValueAtTime(0.0001, now + note.offset);
      gain.gain.exponentialRampToValueAtTime(note.peak, now + note.offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.offset + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.offset);
      osc.stop(now + note.offset + 0.7);
    }
  } catch {
    // Ignore browser autoplay restrictions.
  }
}
