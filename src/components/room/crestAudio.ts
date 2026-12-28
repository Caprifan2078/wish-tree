let crestAudioCtx: AudioContext | null = null;
let crestAudioBuffer: AudioBuffer | null = null;

/** Plays the short royal crest sound; must be called from a user gesture. */
export async function playCrestSound(): Promise<void> {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!crestAudioCtx) crestAudioCtx = new Ctor();
    const ctx = crestAudioCtx;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        /* resumed on the next gesture */
      }
    }
    if (!crestAudioBuffer) {
      const res = await fetch('/room/crest.mp3');
      if (!res.ok) return;
      const data = await res.arrayBuffer();
      crestAudioBuffer = await ctx.decodeAudioData(data);
    }
    const source = ctx.createBufferSource();
    source.buffer = crestAudioBuffer;
    source.connect(ctx.destination);
    source.start();
  } catch {
    /* the sound is a nice-to-have */
  }
}
