import { writeFileSync } from 'node:fs';
import { buildOffline3dFromBase } from '../src/lib/export3d.ts';

const base = process.argv[2] ?? 'http://localhost:4173';
const out = process.argv[3] ?? 'wish-tree-3d-offline.html';
const res = await fetch(base.replace(/\/+$/, '') + '/api/bootstrap');
const boot = res.ok ? await res.json() : null;
const { html, bytes } = await buildOffline3dFromBase(base, (u) => fetch(u));
writeFileSync(out, html, 'utf8');
console.log('offline 3D:', out, Math.round(bytes / 1024) + ' KB', 'wishes:', boot?.stats?.wishes ?? '?');
