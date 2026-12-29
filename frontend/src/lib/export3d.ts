import type { Bootstrap } from '../../../backend/shared/types';
import { BAR_PAINTINGS } from './barPaintings.ts';

/** Assets referenced by the 3D scene and clan badges; inlined as data URLs for the single-file archive. */
export const OFFLINE_ASSET_PATHS: readonly string[] = [
  '/clan/boar.webp',
  '/clan/crest-festive.webp',
  '/clan/crest.webp',
  '/clan/elephant.webp',
  '/clan/gingerbread-boar-rough.webp',
  '/clan/gingerbread-boar.webp',
  '/clan/gingerbread-elephant-rough.webp',
  '/clan/gingerbread-elephant.webp',
  '/clan/gingerbread-horse-rough.webp',
  '/clan/gingerbread-horse.webp',
  '/clan/horse.webp',
  '/clan/orb-crest.webp',
  '/clan/orb-festive.webp',
  '/clan/ornament-boar.webp',
  '/clan/ornament-crest.webp',
  '/clan/ornament-elephant.webp',
  '/clan/ornament-festive.webp',
  '/clan/ornament-horse.webp',
  '/tree/bark-arm.webp',
  '/tree/bark-diff.webp',
  '/tree/bark-nor.webp',
  '/tree/twig-1.webp',
  '/tree/twig-2.webp',
  '/tree/twig-3.webp',
  '/tree/twig-4.webp',
  '/tree/twig-5.webp',
  '/tree/twig-6.webp',
  '/favicon-32.png',
  '/favicon-64.png',
  '/favicon-180.png',
  '/kaban.webp',
  '/bar/backwall.webp',
  '/bar/barback.webp',
  '/bar/goblin-bonk.mp3',
  '/bar/left.webp',
  '/bar/windows.webp',
  ...Object.values(BAR_PAINTINGS),
  '/crab/crab.glb',
  '/room/meetup.webp',
  '/room/crest.mp3',
];

export interface Offline3dParts {
  html: string;
  js: string;
  css: string;
  assets: Record<string, string>;
  snapshot: Bootstrap;
}

/** True when the page was opened from the single-file offline 3D archive. */
export function isOfflineArchive(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as unknown as { __WISH_SNAPSHOT__?: unknown }).__WISH_SNAPSHOT__);
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function mimeForAsset(path: string): string {
  const clean = path.split('?')[0].toLowerCase();
  if (clean.endsWith('.webp')) return 'image/webp';
  if (clean.endsWith('.mp3')) return 'audio/mpeg';
  if (clean.endsWith('.glb')) return 'model/gltf-binary';
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.ico')) return 'image/x-icon';
  if (clean.endsWith('.json')) return 'application/json';
  return 'application/octet-stream';
}

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const OFFLINE_PRELUDE_JS = `(function(){
  var S = window.__WISH_SNAPSHOT__ || {};
  var A = window.__WISH_ASSETS__ || {};
  function norm(u){
    var s = String(u);
    if (s.indexOf('data:') === 0) return null;
    // Three.js loads models through a Request with an absolute URL, including on file://.
    return s.replace(/^https?:\\/\\/[^/]+/, '').replace(/^file:\\/\\/[^/]*(?:\\/[a-z]:)?/i, '').split(/[?#]/)[0];
  }
  function mapUrl(u){ var p=norm(u); return p && A[p] ? A[p] : null; }
  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function(input, init){
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var p = norm(url) || '';
    if (p === '/api/bootstrap') return Promise.resolve(new Response(JSON.stringify(S), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    if (p === '/api/health') return Promise.resolve(new Response('{"ok":true}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
    var mapped = mapUrl(url);
    if (mapped && origFetch) return origFetch(mapped);
    if (p.indexOf('/api/') === 0) return Promise.resolve(new Response(JSON.stringify({ error: 'Офлайн-архив: изменения недоступны' }), { status: 403, headers: { 'Content-Type': 'application/json' } }));
    return origFetch ? origFetch(input, init) : Promise.reject(new Error('offline'));
  };
  if (window.HTMLImageElement) {
    var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (d && d.set && d.get) {
      Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set: function(v){ var m = mapUrl(v); d.set.call(this, m || v); } });
    }
    var sa = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(name, value){ if (String(name).toLowerCase() === 'src'){ var m = mapUrl(value); if (m) value = m; } return sa.call(this, name, value); };
  }
  if (window.XMLHttpRequest) {
    var xo = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(){ var a = Array.prototype.slice.call(arguments); var m = mapUrl(a[1]); if (m) a[1] = m; return xo.apply(this, a); };
  }
  window.__WISH_OFFLINE__ = true;
})();`;

export function assembleOffline3dHtml(parts: Offline3dParts): string {
  let html = parts.html;
  html = html.replace(/<link\b[^>]*>\s*/gi, '');
  html = html.replace(/<script\b[^>]*\bsrc=[^>]*>\s*<\/script>\s*/gi, '');
  const dataScript =
    '<script>window.__WISH_SNAPSHOT__=' + safeJson(parts.snapshot) +
    ';window.__WISH_ASSETS__=' + safeJson(parts.assets) + ';' + OFFLINE_PRELUDE_JS + '</script>\n';
  const style = '<style>' + parts.css.replace(/<\/style/gi, '<\\/style') + '</style>\n';
  html = html.replace(/<\/head>/i, () => dataScript + style + '</head>');
  const moduleScript = '<script type="module">' + parts.js.replace(/<\/script/gi, '<\\/script') + '</script>\n';
  html = html.replace(/<\/body>/i, () => moduleScript + '</body>');
  return html;
}

export interface FetchLikeResponse {
  ok: boolean;
  status: number;
  text(): Promise<string>;
  json(): Promise<unknown>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

/** Collects the current build + live wishes and returns one self-contained HTML file. */
export async function buildOffline3dFromBase(base: string, fetcher: (url: string) => Promise<FetchLikeResponse>): Promise<{ html: string; bytes: number }> {
  const rootUrl = base.replace(/\/+$/, '') + '/';
  const htmlRes = await fetcher(rootUrl);
  if (!htmlRes.ok) throw new Error('Не удалось получить страницу сайта (' + htmlRes.status + ')');
  const html = await htmlRes.text();
  const scriptMatch = html.match(/<script[^>]+src=["']([^"']+)["']/i);
  const styleMatch = html.match(/<link[^>]+href=["']([^"']+\.css[^"']*)["']/i);
  if (!scriptMatch || !styleMatch) throw new Error('В сборке не найдены JS/CSS ассеты');
  const resolve = (p: string): string => (/^https?:/i.test(p) ? p : base.replace(/\/+$/, '') + (p.startsWith('/') ? p : '/' + p));
  const snapRes = await fetcher(base.replace(/\/+$/, '') + '/api/bootstrap');
  if (!snapRes.ok) throw new Error('Не удалось получить данные пожеланий (' + snapRes.status + ')');
  const { loginEnabled, wishes, settings, stats } = (await snapRes.json()) as Bootstrap;
  const snapshot: Bootstrap = { user: null, devMode: false, loginEnabled, wishes, myWish: null, settings, stats };
  const js = await (await fetcher(resolve(scriptMatch[1]))).text();
  const css = await (await fetcher(resolve(styleMatch[1]))).text();
  const assets: Record<string, string> = {};
  for (const p of OFFLINE_ASSET_PATHS) {
    try {
      const r = await fetcher(resolve(p));
      if (!r.ok) continue;
      const bytes = new Uint8Array(await r.arrayBuffer());
      assets[p] = 'data:' + mimeForAsset(p) + ';base64,' + bytesToBase64(bytes);
    } catch {
      // a missing optional asset should not abort the archive
    }
  }
  const out = assembleOffline3dHtml({ html, js, css, assets, snapshot });
  return { html: out, bytes: out.length };
}

/** Admin action: build and download the single-file offline 3D tree with all current wishes. */
export async function download3DWishArchive(): Promise<void> {
  const browserFetcher = (url: string) => fetch(url, { credentials: 'include' });
  const { html } = await buildOffline3dFromBase(window.location.origin, browserFetcher);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  a.href = url;
  a.download = 'wish-tree-3d-offline-' + stamp + '.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
