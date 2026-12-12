// Procedural WebAudio sound: card snaps, hits that land, the echo chime.
// No audio files, no network — oscillators only, after the first gesture.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.1, 980),
  hit: () => { tone(160, 0.16, 'square', 0.14, 60); tone(90, 0.2, 'sine', 0.18, 45); },
  block: () => tone(320, 0.12, 'triangle', 0.12, 240),
  poison: () => tone(880, 0.22, 'sawtooth', 0.05, 440),
  echo: () => { tone(1046, 0.3, 'sine', 0.14); tone(1568, 0.4, 'sine', 0.1, null, 0.07); },
  hurt: () => tone(220, 0.2, 'square', 0.12, 110),
  coin: () => { tone(1318, 0.1, 'square', 0.06); tone(1760, 0.16, 'square', 0.06, null, 0.08); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, null, i * 0.12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.16)),
  turn: () => tone(440, 0.08, 'triangle', 0.08, 330),
};
