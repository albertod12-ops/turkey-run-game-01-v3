// Tiny WebAudio synth: no sound files, no network. M toggles mute.
export function createSfx() {
  let ctx = null;
  let muted = false;
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.08, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  function noiseBurst(dur, vol) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.1, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(gain).connect(c.destination);
    src.start(t0);
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    jump() { tone(420, 0.14, 'square', 0.06, 760); },
    pickup() { tone(880, 0.09, 'sine', 0.09, 1320); },
    feather() { tone(660, 0.12, 'sine', 0.09, 990); tone(990, 0.16, 'sine', 0.07, 1480); },
    gobble() { tone(300, 0.07, 'sawtooth', 0.05, 180); setTimeout(() => tone(260, 0.07, 'sawtooth', 0.05, 150), 90); },
    whistle() { tone(1800, 0.35, 'sine', 0.05, 900); },
    thud() { noiseBurst(0.12, 0.12); tone(120, 0.12, 'triangle', 0.1, 60); },
    stumble() { tone(220, 0.2, 'sawtooth', 0.09, 90); noiseBurst(0.1, 0.08); },
    hide() { tone(520, 0.1, 'sine', 0.06, 780); },
    caught() { tone(392, 0.16, 'sawtooth', 0.09, 370); setTimeout(() => tone(311, 0.16, 'sawtooth', 0.09, 294), 160); setTimeout(() => tone(233, 0.4, 'sawtooth', 0.1, 110), 320); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.09), i * 130)); },
    stage() { tone(523, 0.1, 'triangle', 0.07); setTimeout(() => tone(784, 0.14, 'triangle', 0.07), 110); },
  };
}
