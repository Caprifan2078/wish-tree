import * as THREE from 'three';

export function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

let cachedCobbleTexture: THREE.CanvasTexture | null = null;
export function getCobbleTexture(): THREE.CanvasTexture {
  return (cachedCobbleTexture ??= makeCobbleTexture());
}

let cachedBarSignTexture: THREE.CanvasTexture | null = null;
export function getBarSignTexture(): THREE.CanvasTexture {
  return (cachedBarSignTexture ??= makeCanvasTexture(768, 400, (ctx, w, h) => {
    const board = ctx.createLinearGradient(0, 0, 0, h);
    board.addColorStop(0, '#3a2414');
    board.addColorStop(0.5, '#24150c');
    board.addColorStop(1, '#150c06');
    ctx.fillStyle = board;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#8a6428';
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    for (const [rx, ry] of [
      [26, 26],
      [w - 26, 26],
      [26, h - 26],
      [w - 26, h - 26],
    ]) {
      ctx.fillStyle = '#c9973f';
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    const gold = ctx.createLinearGradient(0, 40, 0, h - 40);
    gold.addColorStop(0, '#fff0b8');
    gold.addColorStop(0.45, '#e8b854');
    gold.addColorStop(1, '#a36f22');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const row = (text: string, y: number, max: number) => {
      let size = max;
      ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
      while (ctx.measureText(text).width > w - 130 && size > 40) {
        size -= 2;
        ctx.font = `800 ${size}px Georgia, "Times New Roman", serif`;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(text, w / 2 + 3, y + 4);
      ctx.fillStyle = gold;
      ctx.fillText(text, w / 2, y);
    };
    row('ГОБЛИНСКИЙ', 140, 104);
    row('ПУНШЪ', 280, 150);
  }));
}

let cachedEntranceSign: THREE.CanvasTexture | null = null;
export function getEntranceSignTexture(): THREE.CanvasTexture {
  return (cachedEntranceSign ??= makeCanvasTexture(384, 112, (ctx, w, h) => {
    ctx.fillStyle = '#24150c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#ffdf9a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 56px Georgia, "Times New Roman", serif';
    ctx.fillText('ВХОД', w / 2, h / 2 + 2);
  }));
}

let cachedMailTexture: THREE.CanvasTexture | null = null;
export function getMailTexture(): THREE.CanvasTexture {
  return (cachedMailTexture ??= makeCanvasTexture(
    96,
    96,
    (ctx, w, h) => {
      ctx.fillStyle = '#1f252e';
      ctx.fillRect(0, 0, w, h);
      const cols = 8;
      const rows = 8;
      for (let r = -1; r <= rows; r++) {
        for (let c = -1; c <= cols; c++) {
          const x = (c + (r & 1 ? 0.5 : 0)) * (w / cols) + w / (cols * 2);
          const y = r * (h / rows) + h / (rows * 2);
          ctx.strokeStyle = '#8793a6';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(6,9,14,0.95)';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.arc(x, y, 2.9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#c3cfdf';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, Math.PI * 1.05, Math.PI * 1.6);
          ctx.stroke();
        }
      }
    },
    [9, 6],
  ));
}

function makeCobbleTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#2b3341';
      ctx.fillRect(0, 0, w, h);
      const rows = 10;
      const rh = h / rows;
      let seed = 913;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * 0.5;
        const cols = 7;
        for (let c = -1; c <= cols; c++) {
          const bw = w / cols;
          const x = (c + offset) * bw;
          const y = r * rh;
          const v = 66 + Math.floor(rnd() * 34);
          ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 22})`;
          ctx.beginPath();
          ctx.roundRect(x + 4, y + 4, bw - 8, rh - 9, 10);
          ctx.fill();
          ctx.fillStyle = `rgba(12,18,30,${0.15 + rnd() * 0.2})`;
          ctx.beginPath();
          ctx.ellipse(x + bw * 0.4, y + rh * 0.6, bw * 0.28, rh * 0.2, rnd(), 0, Math.PI * 2);
          ctx.fill();
          if (rnd() < 0.2) {
            ctx.fillStyle = 'rgba(224,236,252,0.55)';
            ctx.beginPath();
            ctx.ellipse(x + bw * 0.55, y + rh * 0.42, bw * 0.3, rh * 0.22, rnd(), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    },
    [10, 10],
  );
}

export function makeStripeTexture(a: string, b: string): THREE.CanvasTexture {
  return makeCanvasTexture(256, 64, (ctx, w, h) => {
    const count = 8;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i % 2 === 0 ? a : b;
      ctx.fillRect((i / count) * w, 0, w / count + 1, h);
    }
  });
}

function makeNightTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1636');
    g.addColorStop(1, '#2d4a80');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let seed = 771;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(230,240,255,${0.4 + rnd() * 0.5})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h * 0.65, 1 + rnd() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    const mg = ctx.createRadialGradient(w * 0.75, h * 0.22, 2, w * 0.75, h * 0.22, 70);
    mg.addColorStop(0, 'rgba(210,228,255,0.9)');
    mg.addColorStop(1, 'rgba(210,228,255,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e9f2ff';
    ctx.beginPath();
    ctx.arc(w * 0.75, h * 0.22, 24, 0, Math.PI * 2);
    ctx.fill();
  });
}
