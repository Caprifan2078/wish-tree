import {
  CLAN_BADGES,
  RANKS,
  badgeInfo,
  rankInfo,
  type AdminWish,
} from '../../shared/types';

const BADGE_FILES: Array<[string, string]> = CLAN_BADGES.filter((b) => b.image).map((b) => [
  b.id,
  b.image as string,
]);

/** Fetches the clan badge images and returns them as data URLs for offline embedding. */
export async function loadArchiveBadgeImages(): Promise<Record<string, string>> {
  const entries = await Promise.all(
    BADGE_FILES.map(async ([id, url]): Promise<[string, string]> => {
      try {
        const res = await fetch(url);
        if (!res.ok) return [id, ''];
        const blob = await res.blob();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
        return [id, dataUrl];
      } catch {
        return [id, ''];
      }
    }),
  );
  return Object.fromEntries(entries);
}

/** Builds a standalone single-file HTML archive with an interactive 2D Christmas tree. */
export function buildWishArchiveHtml(
  wishes: AdminWish[],
  badgeImages: Record<string, string> = {},
  exportedAt: Date = new Date(),
): string {
  const sorted = [...wishes].sort((a, b) => a.slot - b.slot);
  const archive = {
    exportedAt: exportedAt.toISOString(),
    wishes: sorted.map((w) => ({
      id: w.id,
      nickname: w.nickname,
      text: w.text,
      color: w.color,
      shape: w.shape,
      badge: w.badge,
      badgeLabel: badgeInfo(w.badge).label,
      rank: w.rank,
      rankLabel: rankInfo(w.rank).label,
      rankColor: rankInfo(w.rank).color,
      slot: w.slot,
      spot: w.spot,
      hidden: w.hidden,
      updatedAt: w.updatedAt,
    })),
    badgeImages,
    badgeLabels: Object.fromEntries(CLAN_BADGES.map((b) => [b.id, b.label])),
    ranks: Object.fromEntries(RANKS.map((r) => [r.id, { label: r.label, color: r.color }])),
  };
  const json = JSON.stringify(archive)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const stamp = exportedAt.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ёлка желаний 2027 — архив</title>
<style>
:root{--bg:#050a18;--panel:#0b1428;--panel-2:#101d38;--ink:#f7f3e8;--muted:#9fb2d4;--gold:#f6c453;--line:rgba(255,255,255,.13);--display:'Palatino Linotype','Book Antiqua',Georgia,'Times New Roman',serif;--ui:'Segoe UI',system-ui,-apple-system,Arial,sans-serif}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{font-family:var(--ui);color:var(--ink);background:radial-gradient(1200px 700px at 50% -10%,#17305c 0%,#081226 45%,#040812 100%);overflow-x:hidden}
.snow{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.snow i{position:absolute;top:-12px;width:4px;height:4px;border-radius:50%;background:#eef5ff;opacity:.55;animation:fall linear infinite}
@keyframes fall{to{transform:translateY(110vh) translateX(24px);opacity:.1}}
.top{position:relative;z-index:2;max-width:1280px;margin:0 auto;padding:26px 26px 8px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap}
.kicker{font-size:11.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--gold)}
h1{margin:6px 0 4px;font-family:var(--display);font-weight:700;font-size:clamp(28px,4vw,42px);line-height:1.05;background:linear-gradient(120deg,#fff8e6,#f6c453 65%,#ffe9ad);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{margin:0;font-size:13px;color:var(--muted)}
.legend{font-size:12.5px;line-height:1.45;color:rgba(210,223,245,.75);max-width:330px;border:1px solid var(--line);border-radius:14px;padding:10px 14px;background:rgba(8,16,34,.55)}
.layout{position:relative;z-index:2;max-width:1280px;margin:0 auto;padding:12px 26px 44px;display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:22px;align-items:start}
.tree-panel{min-width:0;border:1px solid var(--line);border-radius:24px;background:linear-gradient(180deg,rgba(11,24,50,.55),rgba(5,10,24,.25));padding:8px 10px 14px;box-shadow:0 24px 60px rgba(0,0,0,.32)}
.tree-stage{position:relative;width:100%;max-width:760px;aspect-ratio:1000/1100;margin:0 auto}
.tree-stage svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.orn-layer{position:absolute;inset:0}
.orn{position:absolute;transform:translate(-50%,-50%);border:0;padding:0;background:transparent;cursor:pointer;width:5.2%;aspect-ratio:1;z-index:2;transition:opacity .2s ease,filter .2s ease,transform .2s ease}
.orn:hover,.orn:focus-visible{transform:translate(-50%,-50%) scale(1.18);z-index:4;outline:none}
.orn.is-dim{opacity:.16;pointer-events:none;filter:grayscale(.6)}
.orn::before{content:'';position:absolute;left:50%;top:-26%;width:2px;height:34%;background:linear-gradient(#f6c453,rgba(246,196,83,.25));transform:translateX(-50%)}
.orn-glow{position:absolute;inset:-38%;border-radius:50%;background:radial-gradient(circle,rgba(255,227,160,.5),rgba(255,227,160,0) 68%);pointer-events:none}
.orn-ball{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0%,var(--c) 34%,rgba(0,0,0,.55) 100%);box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 0 0 2px rgba(255,244,208,.45)}
.orn-badge{position:absolute;inset:-14%;width:128%;height:128%;object-fit:contain;filter:drop-shadow(0 5px 8px rgba(0,0,0,.55))}
.orn-mark{position:absolute;inset:0;display:grid;place-items:center;color:#fff8e3;font-size:clamp(10px,1.4vw,20px);text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}
.orn.is-hidden .orn-ball,.orn.is-hidden .orn-badge{opacity:.65;filter:grayscale(.25)}
.panel{border:1px solid var(--line);border-radius:22px;background:linear-gradient(180deg,rgba(14,26,52,.9),rgba(8,15,32,.92));padding:16px;display:flex;flex-direction:column;gap:12px;max-height:78vh;position:sticky;top:16px}
.panel-head{display:flex;gap:10px;align-items:center}
.panel-head input{flex:1;min-width:0;border:1px solid var(--line);background:rgba(4,9,21,.7);color:var(--ink);border-radius:12px;padding:11px 13px;font:inherit;font-size:14px;outline:none}
.panel-head input:focus{border-color:rgba(246,196,83,.6);box-shadow:0 0 0 3px rgba(246,196,83,.12)}
#shownCount{font-size:12px;color:var(--muted);white-space:nowrap}
.cards{overflow:auto;display:flex;flex-direction:column;gap:9px;padding-right:4px}
.cards::-webkit-scrollbar{width:8px}
.cards::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:99px}
.card{text-align:left;border:1px solid var(--line);background:rgba(255,255,255,.035);color:inherit;border-radius:14px;padding:11px 12px;cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:6px;transition:border-color .2s ease,background .2s ease}
.card:hover,.card:focus-visible{border-color:rgba(246,196,83,.45);background:rgba(246,196,83,.08);outline:none}
.card-top{display:flex;align-items:center;gap:8px}
.card-dot{width:10px;height:10px;border-radius:50%;flex:none;box-shadow:0 0 8px currentColor}
.card-name{font-weight:700;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.card-rank{margin-left:auto;font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 7px;border-radius:99px;border:1px solid currentColor;white-space:nowrap}
.card-text{font-size:12.5px;line-height:1.45;color:rgba(226,234,250,.86);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.card-meta{display:flex;gap:8px;flex-wrap:wrap;font-size:10.5px;color:var(--muted)}
.card-meta .warn{color:#ff9aa2;font-weight:700}
.empty{padding:24px 10px;text-align:center;color:var(--muted);font-size:13px}
.modal{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(2,6,14,.74);backdrop-filter:blur(6px)}
.modal[hidden]{display:none}
.dialog{width:min(560px,100%);max-height:88vh;overflow:auto;border:1px solid rgba(246,196,83,.3);border-radius:22px;background:linear-gradient(180deg,#122442,#0a1429);box-shadow:0 30px 80px rgba(0,0,0,.6);padding:22px;position:relative}
.dialog-close{position:absolute;right:14px;top:14px;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:rgba(4,9,21,.55);color:var(--ink);font-size:16px;cursor:pointer}
.dialog-head{display:flex;align-items:center;gap:12px;padding-right:38px}
.dialog-avatar{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:18px;color:#fff;background:radial-gradient(circle at 32% 28%,#fff5,var(--c,#f6c453) 55%,#0006);box-shadow:0 0 0 2px rgba(255,255,255,.15)}
.dialog-name{font-family:var(--display);font-size:23px;font-weight:700;line-height:1.15}
.dialog-meta{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:12px;color:var(--muted);margin-top:3px}
.dialog-badge{display:block;max-width:110px;max-height:110px;object-fit:contain;margin:14px auto 4px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
.dialog-text{margin:14px 0 0;font-size:15px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;color:#f4f1e8}
.dialog-foot{margin-top:16px;padding-top:12px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11.5px;color:var(--muted)}
.tag{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;border:1px solid currentColor}
.tag.hidden-tag{color:#ff9aa2}
.tag.rank-tag{color:var(--rank,#f6c453)}
@media (max-width:900px){.layout{grid-template-columns:1fr;padding:10px 14px 34px}.panel{position:static;max-height:none}.cards{max-height:420px}.top{padding:20px 16px 4px}.legend{max-width:none}}
@media (max-width:560px){.tree-panel{padding:4px 4px 10px;border-radius:18px}.orn{width:7%}.panel{padding:12px}.dialog{padding:18px}.dialog-name{font-size:20px}}
</style>
</head>
<body>
<div class="snow" id="snow" aria-hidden="true"></div>
<header class="top">
  <div>
    <div class="kicker">Архив желаний · 2027</div>
    <h1>Ёлка желаний</h1>
    <p class="sub">Скачано <span id="exportDate">${stamp}</span> · <span id="wishCount">0</span> пожеланий · <span id="peopleCount">0</span> авторов</p>
  </div>
  <div class="legend">Этот файл работает без интернета. Кликни по игрушке на ёлке или по карточке справа, чтобы прочитать пожелание целиком.</div>
</header>
<main class="layout">
  <section class="tree-panel" aria-label="2D-ёлка с пожеланиями">
    <div class="tree-stage">
      <svg viewBox="0 0 1000 1100" role="img" aria-label="Новогодняя ёлка">
        <defs>
          <radialGradient id="treeAura" cx="50%" cy="42%" r="52%"><stop offset="0%" stop-color="#ffdf9e" stop-opacity=".18"/><stop offset="100%" stop-color="#ffdf9e" stop-opacity="0"/></radialGradient>
          <radialGradient id="starGlow"><stop offset="0%" stop-color="#fff3c4" stop-opacity=".95"/><stop offset="55%" stop-color="#ffc861" stop-opacity=".35"/><stop offset="100%" stop-color="#ffc861" stop-opacity="0"/></radialGradient>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#cfe3ff" stop-opacity=".35"/><stop offset="100%" stop-color="#cfe3ff" stop-opacity="0"/></linearGradient>
        </defs>
        <circle cx="500" cy="480" r="470" fill="url(#treeAura)"/>
        <ellipse cx="500" cy="1010" rx="430" ry="70" fill="url(#ground)"/>
        <ellipse cx="500" cy="975" rx="260" ry="38" fill="#2a0d1c" opacity=".65"/>
        <ellipse cx="500" cy="975" rx="250" ry="34" fill="none" stroke="#f6c453" stroke-width="5" opacity=".72"/>
        <ellipse cx="500" cy="975" rx="196" ry="24" fill="none" stroke="#8e1c2a" stroke-width="6" opacity=".75"/>
        <rect x="473" y="878" width="54" height="112" rx="8" fill="#5a341c"/>
        <rect x="466" y="924" width="68" height="18" rx="6" fill="#402411"/>
        <g stroke="#0a3224" stroke-width="5" stroke-linejoin="round">
          <polygon points="500,520 128,918 872,918" fill="#0c3d2b"/>
          <polygon points="500,420 172,810 828,810" fill="#104a34"/>
          <polygon points="500,322 222,698 778,698" fill="#14563d"/>
          <polygon points="500,228 278,584 722,584" fill="#196348"/>
          <polygon points="500,145 336,468 664,468" fill="#1f7052"/>
          <polygon points="500,78 396,352 604,352" fill="#27815f"/>
        </g>
        <g fill="#f6c453" opacity=".9">
          <circle cx="330" cy="690" r="9"/><circle cx="668" cy="640" r="8"/><circle cx="414" cy="530" r="8"/><circle cx="590" cy="470" r="7"/><circle cx="442" cy="350" r="7"/><circle cx="556" cy="300" r="6"/><circle cx="500" cy="190" r="6"/><circle cx="270" cy="780" r="8"/><circle cx="734" cy="788" r="7"/><circle cx="382" cy="850" r="8"/><circle cx="618" cy="846" r="8"/>
        </g>
        <g fill="none" stroke-linecap="round">
          <path d="M180 770 Q 330 700 500 760 T 820 760" stroke="#f6c453" stroke-width="6" opacity=".7"/>
          <path d="M250 590 Q 400 520 500 570 T 750 580" stroke="#9fdcff" stroke-width="5" opacity=".55"/>
          <path d="M350 395 Q 440 340 500 375 T 650 390" stroke="#ff8fc8" stroke-width="4" opacity=".5"/>
        </g>
        <g>
          <circle cx="250" cy="744" r="12" fill="#ffd27a"/><circle cx="330" cy="716" r="12" fill="#ff7a7a"/><circle cx="430" cy="728" r="12" fill="#7fe7ff"/><circle cx="540" cy="738" r="12" fill="#a8ff9e"/><circle cx="650" cy="748" r="12" fill="#ff9ee0"/><circle cx="750" cy="758" r="12" fill="#fff2c4"/>
          <circle cx="310" cy="570" r="11" fill="#7fe7ff"/><circle cx="410" cy="535" r="11" fill="#ffd27a"/><circle cx="520" cy="550" r="11" fill="#ff7a7a"/><circle cx="630" cy="565" r="11" fill="#a8ff9e"/><circle cx="720" cy="590" r="11" fill="#ff9ee0"/>
          <circle cx="382" cy="380" r="10" fill="#a8ff9e"/><circle cx="468" cy="350" r="10" fill="#fff2c4"/><circle cx="558" cy="360" r="10" fill="#ff9ee0"/><circle cx="632" cy="392" r="10" fill="#ffd27a"/><circle cx="500" cy="268" r="9" fill="#7fe7ff"/>
        </g>
        <g>
          <rect x="118" y="906" width="118" height="86" rx="12" fill="#b9313f"/><rect x="168" y="906" width="22" height="86" fill="#f6c453"/><rect x="118" y="938" width="118" height="20" fill="#f6c453"/><path d="M160 906 q 16 -24 34 0" fill="none" stroke="#f6c453" stroke-width="8"/>
          <rect x="744" y="912" width="108" height="80" rx="12" fill="#1f7a5a"/><rect x="788" y="912" width="20" height="80" fill="#f3d9a4"/><rect x="744" y="942" width="108" height="18" fill="#f3d9a4"/><path d="M780 912 q 14 -22 30 0" fill="none" stroke="#f3d9a4" stroke-width="7"/>
          <rect x="228" y="934" width="76" height="58" rx="10" fill="#d7a13a"/><rect x="260" y="934" width="14" height="58" fill="#a52d3b"/><rect x="228" y="954" width="76" height="14" fill="#a52d3b"/>
          <rect x="690" y="940" width="80" height="54" rx="10" fill="#5b4aa8"/><rect x="724" y="940" width="14" height="54" fill="#f6c453"/><rect x="690" y="960" width="80" height="14" fill="#f6c453"/>
        </g>
        <circle cx="500" cy="64" r="92" fill="url(#starGlow)"/>
        <polygon points="500,8 528,48 578,52 540,82 552,130 500,102 448,130 460,82 422,52 472,48" fill="#ffd766" stroke="#fff3c4" stroke-width="4" stroke-linejoin="round"/>
        <g fill="#eef6ff" opacity=".85">
          <circle cx="85" cy="120" r="3"/><circle cx="190" cy="60" r="2.5"/><circle cx="910" cy="90" r="3"/><circle cx="850" cy="210" r="2.5"/><circle cx="80" cy="380" r="2.5"/><circle cx="930" cy="460" r="3"/><circle cx="130" cy="600" r="2.5"/><circle cx="880" cy="680" r="2.5"/><circle cx="70" cy="840" r="3"/><circle cx="920" cy="860" r="2.5"/>
        </g>
        <g fill="#f7fbff" opacity=".5">
          <ellipse cx="240" cy="880" rx="45" ry="14"/><ellipse cx="770" cy="884" rx="52" ry="15"/><ellipse cx="500" cy="948" rx="80" ry="16"/><ellipse cx="330" cy="898" rx="36" ry="11"/><ellipse cx="678" cy="902" rx="40" ry="12"/>
        </g>
      </svg>
      <div class="orn-layer" id="ornLayer"></div>
    </div>
  </section>
  <aside class="panel" aria-label="Список пожеланий">
    <div class="panel-head">
      <input id="search" type="search" placeholder="Поиск по нику, тексту, рангу…" aria-label="Поиск по пожеланиям">
      <span id="shownCount"></span>
    </div>
    <div class="cards" id="cards"></div>
  </aside>
</main>
<div class="modal" id="modal" hidden>
  <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlgName">
    <button class="dialog-close" id="dlgClose" type="button" aria-label="Закрыть">✕</button>
    <div class="dialog-head">
      <div class="dialog-avatar" id="dlgAvatar">?</div>
      <div>
        <div class="dialog-name" id="dlgName"></div>
        <div class="dialog-meta" id="dlgMeta"></div>
      </div>
    </div>
    <img class="dialog-badge" id="dlgBadge" alt="" hidden>
    <p class="dialog-text" id="dlgText"></p>
    <div class="dialog-foot" id="dlgFoot"></div>
  </div>
</div>
<script>
window.__ARCHIVE__ = ${json};
(function () {
  var data = window.__ARCHIVE__;
  var wishes = data.wishes || [];
  var badgeImages = data.badgeImages || {};
  var ranks = data.ranks || {};
  var badgeLabels = data.badgeLabels || {};
  var TIERS = [
    { apexY: 520, baseY: 918, half: 372 },
    { apexY: 420, baseY: 810, half: 328 },
    { apexY: 322, baseY: 698, half: 278 },
    { apexY: 228, baseY: 584, half: 222 },
    { apexY: 145, baseY: 468, half: 164 },
    { apexY: 78, baseY: 352, half: 104 }
  ];
  var RANK_BANDS = {
    recruit: [0, 0.1], militia: [0.1, 0.2], guard: [0.24, 0.38], senior_guard: [0.4, 0.55], elite_guard: [0.6, 0.82], chieftain: [0.88, 0.88], tsar: [1, 1]
  };
  var RANK_ORDER = ['recruit', 'militia', 'guard', 'senior_guard', 'elite_guard', 'chieftain', 'tsar'];
  function flatHalfWidth(y) {
    var w = 0;
    for (var i = 0; i < TIERS.length; i++) {
      var t = TIERS[i];
      if (y >= t.apexY && y <= t.baseY) {
        w = Math.max(w, t.half * ((y - t.apexY) / (t.baseY - t.apexY)));
      }
    }
    return w;
  }
  function placementForRank(rank, slot, idx) {
    idx = Math.max(0, Math.floor(idx));
    if (rank === 'tsar') {
      if (idx === 0) return { t: 1, special: 'crown', side: 0 };
      var seed = ((Math.max(0, slot) + 1) * 0.6180339887498949) % 1;
      return { t: Math.max(0.93, 1 - idx * 0.03), special: 'crown', side: seed > 0.5 ? 1 : -1 };
    }
    if (rank === 'chieftain') {
      if (idx === 0) return { t: 0.88, special: 'below-star', side: 0 };
      var seed2 = ((Math.max(0, slot) + 2) * 0.6180339887498949) % 1;
      return { t: Math.max(0.8, 0.88 - idx * 0.03), special: 'below-star', side: seed2 > 0.5 ? 1 : -1 };
    }
    var band = RANK_BANDS[rank] || RANK_BANDS.recruit;
    var frac = idx <= 0 ? 0.5 : (idx * 0.6180339887498949) % 1;
    return { t: band[0] + frac * (band[1] - band[0]), special: null, side: 0 };
  }
  function flatPlacement(w, idx) {
    var TOP = 160, BOTTOM = 845;
    var spot = w.spot;
    if (spot && typeof spot.t === 'number' && typeof spot.angle === 'number') {
      var t = Math.max(0, Math.min(1, spot.t));
      var y = BOTTOM - t * (BOTTOM - TOP);
      var x = 500 + Math.cos(spot.angle) * flatHalfWidth(y) * 0.86;
      return { left: (x / 1000) * 100, top: (y / 1100) * 100 };
    }
    var hint = placementForRank(w.rank, w.slot, idx);
    var yy = BOTTOM - hint.t * (BOTTOM - TOP);
    var k = Math.max(0, Math.floor(w.slot)) + 1;
    var xx;
    if (hint.special) {
      xx = 500 + hint.side * (26 + Math.min(3, idx) * 18);
    } else {
      var sign = ((k * 0.6180339887498949) % 1) > 0.5 ? 1 : -1;
      var magnitude = 0.28 + ((k * 0.7548776662466927) % 1) * 0.5;
      xx = 500 + sign * flatHalfWidth(yy) * magnitude;
    }
    return { left: (xx / 1000) * 100, top: (yy / 1100) * 100 };
  }
  var ornLayer = document.getElementById('ornLayer');
  var cardsEl = document.getElementById('cards');
  var searchEl = document.getElementById('search');
  var shownCount = document.getElementById('shownCount');
  var modal = document.getElementById('modal');
  var counters = {};
  var ornByWish = {};
  var cardByWish = {};
  var metaById = {};
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function formatDate(value) {
    if (!value) return '—';
    var iso = value.indexOf('T') >= 0 ? value : value.replace(' ', 'T') + 'Z';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return value;
    try { return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return value; }
  }
  function rankMeta(w) {
    var r = ranks[w.rank] || { label: w.rankLabel || w.rank, color: w.rankColor || '#f6c453' };
    return r;
  }
  function badgeLabel(w) {
    return w.badgeLabel || badgeLabels[w.badge] || '';
  }
  function openWish(w) {
    if (!w) return;
    var rm = rankMeta(w);
    document.getElementById('dlgName').textContent = w.nickname || 'Безымянный';
    var meta = document.getElementById('dlgMeta');
    meta.innerHTML = '';
    var rankTag = el('span', 'tag rank-tag', rm.label);
    rankTag.style.setProperty('--rank', rm.color);
    meta.appendChild(rankTag);
    if (badgeLabel(w) && w.badge !== 'none') meta.appendChild(el('span', '', badgeLabel(w)));
    if (w.hidden) meta.appendChild(el('span', 'tag hidden-tag', 'скрыто модератором'));
    var avatar = document.getElementById('dlgAvatar');
    avatar.style.setProperty('--c', w.color);
    avatar.textContent = Array.from((w.nickname || '?').trim())[0].toUpperCase();
    var badgeImg = document.getElementById('dlgBadge');
    if (badgeImages[w.badge]) {
      badgeImg.src = badgeImages[w.badge];
      badgeImg.alt = badgeLabel(w);
      badgeImg.hidden = false;
    } else {
      badgeImg.hidden = true;
      badgeImg.removeAttribute('src');
    }
    document.getElementById('dlgText').textContent = w.text;
    var foot = document.getElementById('dlgFoot');
    foot.innerHTML = '';
    foot.appendChild(el('span', '', 'Обновлено: ' + formatDate(w.updatedAt)));
    foot.appendChild(el('span', '', 'Цвет игрушки: ' + w.color));
    modal.hidden = false;
    document.getElementById('dlgClose').focus();
  }
  function closeModal() { modal.hidden = true; }
  wishes.forEach(function (w) {
    var idx = counters[w.rank] || 0;
    counters[w.rank] = idx + 1;
    metaById[w.id] = idx;
    var pos = flatPlacement(w, idx);
    var btn = el('button', 'orn' + (w.hidden ? ' is-hidden' : ''));
    btn.type = 'button';
    btn.style.left = pos.left + '%';
    btn.style.top = pos.top + '%';
    btn.style.setProperty('--c', w.color);
    btn.setAttribute('aria-label', (w.nickname || 'Игрушка') + ': ' + w.text);
    btn.appendChild(el('span', 'orn-glow'));
    if (badgeImages[w.badge]) {
      var img = document.createElement('img');
      img.className = 'orn-badge';
      img.src = badgeImages[w.badge];
      img.alt = badgeLabel(w);
      btn.appendChild(img);
    } else {
      btn.appendChild(el('span', 'orn-ball'));
      if (w.shape === 'star') btn.appendChild(el('span', 'orn-mark', '★'));
      else if (w.shape === 'crystal') btn.appendChild(el('span', 'orn-mark', '◆'));
    }
    btn.addEventListener('click', function () { openWish(w); });
    ornLayer.appendChild(btn);
    ornByWish[w.id] = btn;

    var card = el('button', 'card');
    card.type = 'button';
    card.addEventListener('click', function () { openWish(w); });
    var top = el('div', 'card-top');
    var dot = el('span', 'card-dot');
    dot.style.background = w.color;
    dot.style.color = w.color;
    top.appendChild(dot);
    top.appendChild(el('span', 'card-name', w.nickname || 'Безымянный'));
    var rm = rankMeta(w);
    var rankEl = el('span', 'card-rank', rm.label);
    rankEl.style.color = rm.color;
    top.appendChild(rankEl);
    card.appendChild(top);
    card.appendChild(el('div', 'card-text', w.text));
    var meta = el('div', 'card-meta');
    if (w.badge !== 'none' && badgeLabel(w)) meta.appendChild(el('span', '', badgeLabel(w)));
    if (w.hidden) meta.appendChild(el('span', 'warn', 'скрыто'));
    card.appendChild(meta);
    cardsEl.appendChild(card);
    cardByWish[w.id] = card;
  });
  if (!wishes.length) cardsEl.appendChild(el('div', 'empty', 'В архиве пока нет пожеланий.'));
  var nicknames = {};
  wishes.forEach(function (w) { nicknames[(w.nickname || '').toLowerCase()] = 1; });
  document.getElementById('wishCount').textContent = String(wishes.length);
  document.getElementById('peopleCount').textContent = String(Object.keys(nicknames).length);
  document.getElementById('exportDate').textContent = formatDate(data.exportedAt);
  function applyFilter() {
    var q = searchEl.value.trim().toLowerCase();
    var shown = 0;
    wishes.forEach(function (w) {
      var rm = rankMeta(w);
      var hay = ((w.nickname || '') + ' ' + w.text + ' ' + rm.label + ' ' + badgeLabel(w)).toLowerCase();
      var match = !q || hay.indexOf(q) >= 0;
      if (cardByWish[w.id]) cardByWish[w.id].style.display = match ? '' : 'none';
      if (ornByWish[w.id]) ornByWish[w.id].classList.toggle('is-dim', !match);
      if (match) shown++;
    });
    shownCount.textContent = shown + ' из ' + wishes.length;
  }
  searchEl.addEventListener('input', applyFilter);
  applyFilter();
  document.getElementById('dlgClose').addEventListener('click', closeModal);
  modal.addEventListener('mousedown', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  var snow = document.getElementById('snow');
  for (var i = 0; i < 42; i++) {
    var flake = document.createElement('i');
    flake.style.left = (Math.random() * 100) + 'vw';
    flake.style.animationDuration = (7 + Math.random() * 9) + 's';
    flake.style.animationDelay = (-Math.random() * 12) + 's';
    flake.style.opacity = String(0.25 + Math.random() * 0.5);
    flake.style.transform = 'scale(' + (0.6 + Math.random() * 1.3) + ')';
    snow.appendChild(flake);
  }
})();
</script>
</body>
</html>`;
}

/** Creates the archive and starts a browser download of the standalone HTML file. */
export async function downloadWishArchive(wishes: AdminWish[]): Promise<void> {
  const badgeImages = await loadArchiveBadgeImages();
  const html = buildWishArchiveHtml(wishes, badgeImages);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `wish-tree-2027-${stamp}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
