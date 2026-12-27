// Plays a short two-tone sound and vibrates the phone. If the browser blocks sound until a tap,
// the first tap on the screen (or on the bell) unlocks it.
let ctx: AudioContext | null = null;

export function playMessageSound(): void {
  try {
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    ctx = ctx ?? new AudioCtor();
    if (ctx.state === 'suspended') void ctx.resume();
    const audio = ctx;
    const start = audio.currentTime;
    [880, 1320].forEach((freq, i) => {
      const t = start + i * 0.14;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  } catch {
    // Sound is optional
  }
  if ('vibrate' in navigator) navigator.vibrate?.([120, 80, 120]);
}

export function unlockSound(): void {
  try {
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    ctx = ctx ?? new AudioCtor();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    // ignore
  }
}
