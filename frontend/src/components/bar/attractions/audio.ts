type AudioCtor = typeof AudioContext;
// Skip the silence at the start of the MP3 so the sound lands with the mallet.
const GOBLIN_PUNCH_SOUND_OFFSET = 0.56;
let sharedAudio: AudioContext | null = null;
let goblinPunchBuffer: Promise<AudioBuffer> | null = null;

function getBarAudio() {
  if (sharedAudio) return sharedAudio;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (Ctor) sharedAudio = new Ctor();
  return sharedAudio;
}

export function playHarmonica() {
  try {
    const ctx = getBarAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.03;
    const melody = [261.63, 329.63, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 392.0, 440.0, 523.25, 659.25];
    melody.forEach((freq, i) => {
      const start = t0 + i * 0.155;
      const dur = 0.17;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.02);
      gain.gain.setValueAtTime(0.075, start + dur * 0.68);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2300, start);
      filter.Q.value = 1.1;
      const vibrato = ctx.createOscillator();
      vibrato.frequency.setValueAtTime(5.6, start);
      const vibratoGain = ctx.createGain();
      vibratoGain.gain.setValueAtTime(11, start);
      vibrato.connect(vibratoGain);
      for (const [type, detune] of [
        ['sawtooth', -6],
        ['square', 5],
      ] as const) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(detune, start);
        vibratoGain.connect(osc.detune);
        osc.connect(filter);
        osc.start(start);
        osc.stop(start + dur + 0.04);
      }
      vibrato.start(start);
      vibrato.stop(start + dur + 0.04);
      filter.connect(gain);
      gain.connect(ctx.destination);
    });
  } catch {
    /* sound is a bonus, never block the scene */
  }
}

export async function playGoblinPunchSound(impactAt: number) {
  try {
    const ctx = getBarAudio();
    if (!ctx) return;
    const ready = ctx.resume();
    goblinPunchBuffer ??= fetch('/bar/goblin-bonk.mp3').then(async (response) => {
      if (!response.ok) throw new Error('Не удалось загрузить звук удара');
      return ctx.decodeAudioData(await response.arrayBuffer());
    });
    const [, buffer] = await Promise.all([ready, goblinPunchBuffer]);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const startAt = ctx.currentTime + Math.max(0, (impactAt - performance.now()) / 1000);
    source.start(startAt, GOBLIN_PUNCH_SOUND_OFFSET);
  } catch {
    goblinPunchBuffer = null;
  }
}
