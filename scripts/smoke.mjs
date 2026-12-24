// Смоук-тест локального Node.js API. Запускать только с тестовой базой.
// Запуск: node scripts/smoke.mjs
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8787';

function assert(cond, message) {
  if (!cond) throw new Error(`FAIL: ${message}`);
  console.log(`ok - ${message}`);
}

class Client {
  constructor(cookieName = 'wt_session') {
    this.cookieName = cookieName;
    this.cookie = '';
  }
  async request(path, options = {}) {
    const headers = new Headers(options.headers ?? {});
    if (this.cookie) headers.set('Cookie', this.cookie);
    if (options.body) headers.set('Content-Type', 'application/json');
    const res = await fetch(BASE + path, { ...options, headers, redirect: 'manual' });
    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const sc of setCookies) {
      const pair = sc.split(';')[0];
      const [name, value] = pair.split('=');
      if (name === this.cookieName) {
        this.cookie = value ? pair : '';
      }
    }
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: res.status, data, location: res.headers.get('location') };
  }
}

const guest = new Client();
let res = await guest.request('/api/bootstrap');
assert(res.status === 200, 'bootstrap as guest');
assert(res.data.devMode === true, 'devMode enabled locally');
assert(res.data.loginEnabled === false && res.data.user === null, 'Discord login is disabled');
assert(res.data.wishes.length >= 7, 'seeded wishes visible');
const wishesBefore = res.data.wishes.length;
const legacyWish = res.data.wishes.find((wish) => wish.nickname === 'Снежная Лиса');
assert(legacyWish?.spot === null && typeof legacyWish.slot === 'number', 'legacy wish has fallback nickname and no spot');

const anonymous = new Client('wt_guest');
res = await anonymous.request('/api/auth/login');
assert(res.status === 302 && res.location === '/?auth=disabled', 'Discord login redirects while disabled');

for (const [path, ownWish] of [
  ['/api/wishes/me', 'myWish'],
  ['/api/room-wishes/me', 'myRoomWish'],
]) {
  const wish = { text: 'без входа', color: '#f6c453', shape: 'ball' };
  res = await anonymous.request(path, { method: 'PUT', body: JSON.stringify(wish) });
  assert(
    res.status === 200 && anonymous.cookie && res.data.wish.nickname === 'Гость',
    `guest creates wish at ${path} with default nickname`,
  );
  const id = res.data.wish.id;
  const slot = res.data.wish.slot;

  const edits = ['изменённое пожелание', 'повторное пожелание'];
  const saved = await Promise.all(edits.map((text) => anonymous.request(path, {
    method: 'PUT',
    body: JSON.stringify({ ...wish, text }),
  })));
  assert(
    saved.every(({ status, data }) => status === 200 && data.wish.id === id && data.wish.slot === slot),
    `concurrent edits keep the original ID and slot at ${path}`,
  );

  res = await anonymous.request('/api/bootstrap');
  const sceneWishes = ownWish === 'myWish' ? res.data.wishes : res.data.roomWishes;
  assert(
    edits.includes(res.data[ownWish]?.text) && sceneWishes.filter((item) => item.nickname === 'Гость').length === 1,
    `bootstrap returns one ${ownWish} for guest`,
  );
  res = await anonymous.request(path, { method: 'DELETE' });
  assert(res.status === 200, `guest deletes own wish at ${path}`);
  res = await anonymous.request('/api/bootstrap');
  assert(res.data[ownWish] === null, `bootstrap confirms ${ownWish} was deleted`);
}

res = await anonymous.request('/api/admin/overview');
assert(res.status === 403, 'guest cookie grants no admin access');

res = await anonymous.request('/api/wishes/me', {
  method: 'PUT',
  headers: { Origin: 'https://other.invalid' },
  body: JSON.stringify({ text: 'другой сайт', color: '#f6c453', shape: 'ball' }),
});
assert(res.status === 403, 'foreign Origin blocked');

// Dev login as user
res = await guest.request('/api/auth/dev?as=user');
assert(res.status === 302 && guest.cookie, 'dev login sets session cookie');
res = await guest.request('/api/bootstrap');
assert(res.data.user?.nickname === 'Гость' && res.data.user.isAdmin === false, 'guest session active');

res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({
    nickname: '  Снеговик  ',
    text: '  Пусть сбудется! 🎄  ',
    color: '#7fd8ff',
    shape: 'star',
    badge: 'crest',
    spot: { t: 0.4, angle: 1.2 },
  }),
});
assert(
  res.status === 200 &&
    res.data.wish.text === 'Пусть сбудется! 🎄' &&
    res.data.wish.badge === 'crest' &&
    res.data.wish.nickname === 'Снеговик' &&
    Math.abs(res.data.wish.spot.t - 0.4) < 0.0001,
  'create wish with clan badge, nickname and spot',
);
const myWishId = res.data.wish.id;
res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({ nickname: '   ', text: 'hack', color: '#7fd8ff', shape: 'star' }),
});
assert(res.status === 400, 'rejects empty nickname');

res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({ text: 'hack', color: '#7fd8ff', shape: 'star', badge: 'dragon' }),
});
assert(res.status === 400, 'rejects unknown clan badge');

res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({ text: 'x'.repeat(1001), color: '#7fd8ff', shape: 'star' }),
});
assert(res.status === 400, 'rejects >1000 chars');
res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({ text: 'hack', color: '#000000', shape: 'star' }),
});
assert(res.status === 400, 'rejects unknown color');

res = await guest.request('/api/bootstrap');
assert(res.data.myWish?.id === myWishId && res.data.wishes.length === wishesBefore + 1, 'new wish appears in bootstrap');

res = await guest.request('/api/admin/overview');
assert(res.status === 403, 'non-admin blocked from admin API');

// Logout guest
res = await guest.request('/api/auth/logout', { method: 'POST' });
assert(res.status === 200, 'logout');
res = await guest.request('/api/bootstrap');
assert(res.data.user === null, 'session cleared after logout');

// Admin flow
const admin = new Client();
res = await admin.request('/api/auth/dev?as=admin');
assert(res.status === 302, 'dev admin login');
res = await admin.request('/api/bootstrap');
assert(res.data.user?.isAdmin === true, 'admin flag set');

res = await admin.request('/api/admin/overview');
assert(res.status === 200 && res.data.wishes.length >= wishesBefore + 1, 'admin overview');
const guestUser = res.data.users.find((u) => u.username === 'guest');
assert(!!guestUser, 'guest user present');

res = await admin.request(`/api/admin/wishes/${myWishId}/hide`, {
  method: 'POST',
  body: JSON.stringify({ hidden: true }),
});
assert(res.status === 200 && res.data.hidden === true, 'admin hides wish');

res = await guest.request('/api/bootstrap');
assert(res.data.wishes.every((w) => w.id !== myWishId), 'hidden wish excluded from public');

await guest.request('/api/auth/dev?as=user');
res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({ text: 'изменение скрытого пожелания', color: '#f6c453', shape: 'ball' }),
});
assert(res.status === 200 && res.data.wish.id === myWishId && res.data.wish.hidden, 'editing preserves moderation status');

res = await admin.request(`/api/admin/wishes/${myWishId}/hide`, {
  method: 'POST',
  body: JSON.stringify({ hidden: false }),
});
assert(res.status === 200, 'admin unhides wish');

res = await admin.request('/api/admin/settings', {
  method: 'PUT',
  body: JSON.stringify({ announcement: 'Смоук-тест объявления', submissionsOpen: false }),
});
assert(res.status === 200 && res.data.settings.submissionsOpen === false, 'admin updates settings');

// Guest cannot write while closed
res = await guest.request('/api/auth/dev?as=user');
res = await guest.request('/api/wishes/me', {
  method: 'PUT',
  body: JSON.stringify({ text: 'закрыто', color: '#f6c453', shape: 'ball' }),
});
assert(res.status === 403, 'writes blocked when submissions closed');

// Admin bans guest
res = await admin.request(`/api/admin/users/${guestUser.id}/ban`, {
  method: 'POST',
  body: JSON.stringify({ ban: true, reason: 'смоук-тест' }),
});
assert(res.status === 200 && res.data.banned === true, 'admin bans user');
res = await guest.request('/api/bootstrap');
assert(res.data.user === null, 'banned user session revoked');

res = await admin.request(`/api/admin/users/${guestUser.id}/ban`, {
  method: 'POST',
  body: JSON.stringify({ ban: false }),
});
assert(res.status === 200, 'admin unbans user');

// Cleanup: reopen, delete test wish
res = await admin.request('/api/admin/settings', {
  method: 'PUT',
  body: JSON.stringify({ announcement: '', submissionsOpen: true }),
});
assert(res.status === 200, 'settings restored');
res = await admin.request(`/api/admin/wishes/${myWishId}`, { method: 'DELETE' });
assert(res.status === 200, 'test wish deleted');

res = await admin.request('/api/admin/overview');
assert(res.data.audit.length > 0, 'audit log records admin actions');
res = await guest.request('/api/bootstrap');
assert(res.data.wishes.length === wishesBefore && res.data.settings.announcement === '', 'state restored');

console.log('\nALL SMOKE CHECKS PASSED');
