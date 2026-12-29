interface OrnamentSway {
  angle: number;
  velocity: number;
}

const STIFFNESS = 32;
const DECAY_RATE = 4.1 / 2;
const FREQUENCY = Math.sqrt(STIFFNESS - DECAY_RATE ** 2);

export function advanceOrnamentSway(sway: OrnamentSway, target: number, delta: number): void {
  // Solve the damped spring with a constant target over the frame to keep it stable during frame drops.
  const displacement = sway.angle - target;
  const velocity = sway.velocity;
  const decay = Math.exp(-DECAY_RATE * delta);
  const phase = FREQUENCY * delta;
  const cosine = Math.cos(phase);
  const sineOverFrequency = Math.sin(phase) / FREQUENCY;

  sway.angle = target + decay * (
    displacement * cosine + (velocity + DECAY_RATE * displacement) * sineOverFrequency
  );
  sway.velocity = decay * (
    velocity * cosine - (DECAY_RATE * velocity + STIFFNESS * displacement) * sineOverFrequency
  );
}
