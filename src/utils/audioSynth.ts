// Web Audio API ambient lofi synthesizer for student focus & background study music

type Listener = (playing: boolean) => void;

class LofiAudioPlayer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private gainNode: GainNode | null = null;
  private timer: number | null = null;
  private volume = 0.6;
  private chordIndex = 0;
  private listeners = new Set<Listener>();

  // Lofi progression in C major 7 / A minor (Cmaj7 - Am9 - Dm7 - G9sus)
  private chords = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0, 493.88],
    [293.66, 349.23, 440.0, 523.25],
    [196.0, 261.63, 293.66, 392.0, 440.0],
  ];

  /** Listens for play/pause changes. Calls the listener once right away. Returns an unsubscribe function. */
  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.isPlaying);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener(this.isPlaying));
  }

  private getAudioContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(this.volume * 0.25, this.ctx.currentTime, 0.1);
    }
  }

  public play() {
    if (this.isPlaying) return;
    try {
      const ctx = this.getAudioContext();
      this.isPlaying = true;

      // Replace the previous master gain instead of leaving it connected
      this.gainNode?.disconnect();
      this.gainNode = ctx.createGain();
      this.gainNode.gain.setValueAtTime(this.volume * 0.25, ctx.currentTime);
      this.gainNode.connect(ctx.destination);

      this.playNextChord();
      this.timer = window.setInterval(() => this.playNextChord(), 3500);
      this.emit();
    } catch (err) {
      this.isPlaying = false;
      console.warn('Web Audio playback failed or blocked:', err);
      this.emit();
    }
  }

  private playNextChord() {
    if (!this.ctx || !this.gainNode || !this.isPlaying) return;

    const ctx = this.ctx;
    const chord = this.chords[this.chordIndex % this.chords.length];
    this.chordIndex++;

    const now = ctx.currentTime;
    const duration = 3.6;

    // Filter to give warm, mellow lofi texture
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450 + Math.random() * 150, now);
    filter.Q.setValueAtTime(1.5, now);
    filter.connect(this.gainNode);

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      // Subtle vintage lofi detuning
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 1.5, now);

      // Envelope: gentle attack, long warm release
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.08 / (idx + 1), now + 0.5);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(noteGain);
      noteGain.connect(filter);

      osc.start(now);
      osc.stop(now + duration);
    });

    // Detach this chord's filter once it has finished, so nodes don't pile up in long sessions
    window.setTimeout(() => filter.disconnect(), (duration + 0.5) * 1000);
  }

  public pause() {
    this.isPlaying = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
    }
    this.emit();
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play();
      return this.isPlaying;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const lofiPlayer = new LofiAudioPlayer();
