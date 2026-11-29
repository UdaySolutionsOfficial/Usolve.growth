// Web Audio API Synthesized Sound System for USolve Platform Notifications
// Produces an elegant, modern, professional chime without external audio files.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a signature USolve notification chime.
 * Uses a gentle, harmonic chord sequence (E5 -> A5 -> B5 -> E6).
 */
export function playNotificationSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Harmonic chime note sequence: [frequency (Hz), start offset (sec), duration (sec), gain]
    const notes: Array<[number, number, number, number]> = [
      [659.25, 0.0, 0.35, 0.15],   // E5
      [880.00, 0.08, 0.45, 0.22],  // A5
      [987.77, 0.16, 0.55, 0.25],  // B5
      [1318.51, 0.24, 0.85, 0.30], // E6 (Sustained bell chime)
    ];

    notes.forEach(([freq, offset, duration, peakGain]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);

      // Attack and exponential decay envelope
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + offset);
      osc.stop(now + offset + duration);
    });
  } catch (err) {
    // Graceful silent fallback if Web Audio is restricted by browser autoplay policy
    console.debug('Notification audio playback deferred:', err);
  }
}
