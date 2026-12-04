// Web Audio API Synthesized Sound System for USolve Platform Notifications
// Produces an elegant, modern, professional chime without external audio files.
// Handles browser autoplay policy with automatic unlock on first user gesture.

let audioCtx: AudioContext | null = null;
let isUnlocked = false;

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

/**
 * Resumes AudioContext on any user interaction so background/realtime notifications
 * can chime without browser autoplay blocking.
 */
export function unlockAudioContext(): void {
  if (typeof window === 'undefined') return;
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        isUnlocked = true;
      })
      .catch(() => {});
  } else if (ctx && ctx.state === 'running') {
    isUnlocked = true;
  }
}

// Auto-bind interaction listeners in browser
if (typeof window !== 'undefined') {
  const unlockEvents = ['click', 'keydown', 'touchstart', 'pointerdown'];
  const handleInteraction = () => {
    unlockAudioContext();
    if (isUnlocked) {
      unlockEvents.forEach((evt) => window.removeEventListener(evt, handleInteraction));
    }
  };
  unlockEvents.forEach((evt) =>
    window.addEventListener(evt, handleInteraction, { once: false, passive: true })
  );
}

/**
 * Plays a signature USolve notification chime.
 * Uses a crystal-clear harmonic bell sequence (E5 -> A5 -> B5 -> E6)
 * with attack/decay envelopes and subtle warm overtones.
 */
export function playNotificationSound(): void {
  try {
    // Check if user has disabled sound in platform settings
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('usolve_platform_settings');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.notificationSettings?.chimeSoundEnabled === false) {
            return;
          }
        }
      } catch {}
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    // If context is still suspended, try resuming immediately
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Harmonic chime note sequence: [frequency (Hz), start offset (sec), duration (sec), gain]
    const notes: Array<[number, number, number, number]> = [
      [659.25, 0.0, 0.4, 0.18],    // E5
      [880.00, 0.09, 0.5, 0.24],   // A5
      [987.77, 0.18, 0.6, 0.28],   // B5
      [1318.51, 0.27, 0.95, 0.35], // E6 (Sustained crystal bell chime)
    ];

    notes.forEach(([freq, offset, duration, peakGain]) => {
      // Primary sine oscillator for crystal clarity
      const oscPrimary = ctx.createOscillator();
      const gainPrimary = ctx.createGain();

      oscPrimary.type = 'sine';
      oscPrimary.frequency.setValueAtTime(freq, now + offset);

      gainPrimary.gain.setValueAtTime(0.0001, now + offset);
      gainPrimary.gain.exponentialRampToValueAtTime(peakGain, now + offset + 0.02);
      gainPrimary.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);

      oscPrimary.connect(gainPrimary);
      gainPrimary.connect(ctx.destination);

      oscPrimary.start(now + offset);
      oscPrimary.stop(now + offset + duration);

      // Warm overtone oscillator (subtle triangle wave)
      const oscWarm = ctx.createOscillator();
      const gainWarm = ctx.createGain();

      oscWarm.type = 'triangle';
      oscWarm.frequency.setValueAtTime(freq * 2, now + offset); // Octave overtone

      gainWarm.gain.setValueAtTime(0.0001, now + offset);
      gainWarm.gain.exponentialRampToValueAtTime(peakGain * 0.2, now + offset + 0.015);
      gainWarm.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration * 0.5);

      oscWarm.connect(gainWarm);
      gainWarm.connect(ctx.destination);

      oscWarm.start(now + offset);
      oscWarm.stop(now + offset + duration * 0.5);
    });
  } catch (err) {
    console.debug('Notification audio playback deferred:', err);
  }
}
