'use client';

/**
 * Emergency siren made by the browser (Web Audio API): no sound file needed,
 * so it also works offline. Sweeps between 650 Hz and 950 Hz.
 */
type AudioContextClass = typeof AudioContext;

let ctx: AudioContext | null = null;
let osc: OscillatorNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;

export function isSirenOn() {
  return osc !== null;
}

export function startSiren(): boolean {
  if (osc) return true;
  try {
    const Ctor: AudioContextClass | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextClass }).webkitAudioContext;
    if (!Ctor) return false;
    ctx ??= new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, ctx.currentTime); // loud enough, not deafening
    osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(700, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    let up = true;
    timer = setInterval(() => {
      if (!osc || !ctx) return;
      osc.frequency.exponentialRampToValueAtTime(up ? 950 : 650, ctx.currentTime + 0.35);
      up = !up;
    }, 400);
    return true;
  } catch {
    return false;
  }
}

export function stopSiren() {
  if (timer) clearInterval(timer);
  timer = null;
  if (osc) {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      /* already stopped */
    }
  }
  osc = null;
}
