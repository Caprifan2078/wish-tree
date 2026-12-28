import { useMemo } from 'react';
import { seeded } from './seeded';

export function FlatSnow() {
  const flakes = useMemo(() => {
    const rnd = seeded(9091);
    return Array.from({ length: 26 }, () => ({
      left: rnd() * 100,
      delay: rnd() * 9,
      duration: 7 + rnd() * 8,
      size: 2 + rnd() * 5,
      opacity: 0.25 + rnd() * 0.5,
    }));
  }, []);

  return (
    <div className="flat-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDelay: `${-f.delay}s`,
            animationDuration: `${f.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
