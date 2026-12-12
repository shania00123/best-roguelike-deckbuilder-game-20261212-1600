// All sound is synthesised with WebAudio: card snaps, hits, coins, chimes.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  playCard: () => tone(660, 0.09, 'triangle', 0.06, 240),
  hit: () => tone(150, 0.14, 'sawtooth', 0.09, -80),
  block: () => tone(320, 0.1, 'square', 0.045, -60),
  coin: () => { tone(1180, 0.08, 'sine', 0.06); setTimeout(() => tone(1560, 0.12, 'sine', 0.06), 60); },
  hurt: () => tone(210, 0.18, 'sawtooth', 0.09, -110),
  turn: () => tone(440, 0.08, 'triangle', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.07), i * 140)),
  pick: () => tone(880, 0.1, 'sine', 0.06, 160),
};
