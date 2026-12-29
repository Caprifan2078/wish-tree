import { readdir, readFile } from "node:fs/promises";
import { createClient } from "@libsql/client";
import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { handleRequest } from "../server/api.ts";
import { authConfig } from "../server/config.ts";
import { writeTransaction } from "../server/database.ts";
import type { AdminOverview, Bootstrap } from "../shared/types.ts";

const db = createClient({ url: ":memory:" });
const appOrigin = "https://wish-tree.example";

beforeAll(async () => {
  const directory = new URL("../migrations/", import.meta.url);
  for (const name of (await readdir(directory)).filter((name) => name.endsWith(".sql")).sort()) {
    const sql = await readFile(new URL(name, directory), "utf8");
    await writeTransaction(db, (tx) => tx.executeMultiple(sql));
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

afterAll(() => db.close());

test("Vercel dispatches the original and rewritten URLs with the same API rules", async () => {
  vi.stubEnv("DEV_AUTH", "1");
  const { default: api } = await import("../../api/index.ts");
  const request = (path: string, init?: RequestInit) => api.fetch(new Request(appOrigin + path, init));

  for (const path of ["/api/health", "/api/index?__wt_path=health"]) {
    const res = await request(path);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("strict-transport-security")).toContain("max-age=");
  }
  for (const path of ["/api/visit", "/api/index?__wt_path=visit"]) {
    expect((await request(path, { method: "POST" })).status).toBe(204);
  }
  for (const path of ["/api/auth/dev?as=admin", "/api/index?__wt_path=auth%2Fdev&as=admin"]) {
    const res = await request(path);
    expect(res.status).toBe(404);
    expect(res.headers.getSetCookie()).toEqual([]);
  }
  const callback = await request("/api/index?__wt_path=auth%2Fcallback&code=sample&state=sample");
  expect(callback.headers.get("location")).toBe("/?auth=error");
  for (const path of ["/api/wishes/me", "/api/index?__wt_path=wishes%2Fme"]) {
    for (const method of ["PUT", "DELETE"]) {
      const res = await request(path, { method, headers: { Cookie: "wt_guest=legacy" } });
      expect(res.status).toBe(401);
      expect(res.headers.getSetCookie()).toEqual([]);
    }
  }
  for (const path of ["/api/room-wishes/me", "/api/index?__wt_path=room-wishes%2Fme"]) {
    for (const method of ["PUT", "DELETE"]) {
      expect((await request(path, { method })).status).toBe(404);
    }
  }
  const moderation = "/api/index?__wt_path=admin%2Fwishes%2F123%2Fhide";
  expect((await request(moderation, { method: "POST" })).status).toBe(401);
  expect((await request(moderation, { method: "POST", headers: { Origin: "https://other.invalid" } })).status).toBe(403);
  expect((await request("/api/index?__wt_path=..%2Fhealth")).status).toBe(404);
});

test("OAuth keeps the canonical callback, role checks and separate HTTPS cookies", async () => {
  const vars = {
    APP_ORIGIN: appOrigin,
    DISCORD_CLIENT_ID: "test-id",
    DISCORD_CLIENT_SECRET: "test-secret",
    DISCORD_GUILD_ID: "test-guild",
    DISCORD_ROLE_IDS: "member",
    ADMIN_ROLE_IDS: "admin, other-admin",
  };
  const env = {
    ...authConfig(vars),
    getDatabase: () => db,
  };
  const envWithoutAdminRole = { ...env, ...authConfig({ ...vars, ADMIN_ROLE_IDS: "other-admin" }) };
  const request = (path: string, init?: RequestInit, config = env) =>
    handleRequest(new Request(appOrigin + path, init), config);

  const alias = await handleRequest(new Request("https://preview.example/api/auth/login?next=/admin"), env);
  expect(alias.headers.get("location")).toBe(appOrigin + "/api/auth/login?next=%2Fadmin");
  expect(alias.headers.getSetCookie()).toEqual([]);
  const login = await request("/api/auth/login?next=/admin");
  const authorize = new URL(login.headers.get("location")!);
  const redirectUri = appOrigin + "/api/auth/callback";
  expect(authorize.searchParams.get("redirect_uri")).toBe(redirectUri);
  const cookies = login.headers.getSetCookie();
  expect(cookies).toHaveLength(2);
  expect(cookies.every((cookie) => ["HttpOnly", "SameSite=Lax", "Secure"].every((flag) => cookie.includes(flag)))).toBe(true);

  let roles = ["admin"];
  let memberError: { status: number; code: number } | undefined;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith("/oauth2/token")) {
        expect((init?.body as URLSearchParams).get("redirect_uri")).toBe(redirectUri);
        expect((init?.body as URLSearchParams).get("code")).toBe("test-code");
        return Response.json({ access_token: "test-access" });
      }
      if (url.endsWith("/member")) {
        expect(init?.cache).toBe("no-store");
        if (memberError) return Response.json({ code: memberError.code }, { status: memberError.status });
        return Response.json({ roles, nick: "Ник на сервере" });
      }
      return Response.json({ id: "123456789012345678", username: "test-user" });
    }),
  );
  const state = authorize.searchParams.get("state");
  const init = { headers: { Cookie: cookies.map((cookie) => cookie.split(";")[0]).join("; ") } };
  const invalid = await request("/api/auth/callback?code=test-code&state=invalid", init);
  expect(invalid.headers.get("location")).toBe("/?auth=error");
  expect(fetch).not.toHaveBeenCalled();

  const callbackPath = `/api/auth/callback?code=test-code&state=${state}`;
  const denied = await request(callbackPath, init);
  expect(denied.headers.get("location")).toBe("/?auth=denied");
  expect(denied.headers.getSetCookie()).toHaveLength(2);

  async function completeLogin(config = env) {
    const login = await request("/api/auth/login?next=/admin", undefined, config);
    const state = new URL(login.headers.get("location")!).searchParams.get("state");
    const cookie = login.headers.getSetCookie().map((cookie) => cookie.split(";")[0]).join("; ");
    return request(`/api/auth/callback?code=test-code&state=${state}`, { headers: { Cookie: cookie } }, config);
  }

  async function signIn(isAdmin: boolean, config = env) {
    const allowed = await completeLogin(config);
    expect(allowed.headers.get("location")).toBe("/admin");
    expect(allowed.headers.getSetCookie()).toHaveLength(3);
    const session = allowed.headers.getSetCookie().find((cookie) => cookie.startsWith("wt_session="))!;
    expect(session).toContain("Max-Age=604800");
    const init = { headers: { Cookie: session.split(";")[0] } };
    const res = await request("/api/bootstrap", init, config);
    const bootstrap = await res.json();
    expect(bootstrap.user).toMatchObject({ isAdmin, discordId: "123456789012345678", nickname: "Ник на сервере" });
    expect(bootstrap.devMode).toBe(false);
    expect(bootstrap.loginEnabled).toBe(true);
    expect((await request("/api/admin/overview", init, config)).status).toBe(isAdmin ? 200 : 403);
    return init;
  }

  async function signOut(session: RequestInit, config = env) {
    const logout = await request("/api/auth/logout", { ...session, method: "POST" }, config);
    expect(logout.status).toBe(200);
    expect(logout.headers.getSetCookie()[0]).toContain("Max-Age=0");
    const bootstrap = await request("/api/bootstrap", session, config);
    expect((await bootstrap.json()).user).toBeNull();
  }

  roles = ["member", "admin"];
  await signOut(await signIn(true));
  await signOut(await signIn(false, envWithoutAdminRole));

  const secondAdminSession = await signIn(true);
  roles = ["member"];
  const memberSession = await signIn(false);
  expect((await request("/api/admin/overview", secondAdminSession)).status).toBe(403);
  await signOut(memberSession);

  roles = ["member", "admin"];
  const thirdAdminSession = await signIn(true);
  roles = [];
  const deniedAfterRemovingRoles = await completeLogin();
  expect(deniedAfterRemovingRoles.headers.get("location")).toBe("/?auth=denied");
  expect((await request("/api/admin/overview", thirdAdminSession)).status).toBe(401);

  roles = ["member", "admin", "other-admin"];
  const sessionWithBothRoles = await signIn(true, envWithoutAdminRole);

  memberError = { status: 503, code: 0 };
  expect((await completeLogin()).headers.get("location")).toBe("/?auth=denied");
  expect((await request("/api/admin/overview", sessionWithBothRoles)).status).toBe(200);

  memberError = { status: 404, code: 10007 };
  expect((await completeLogin()).headers.get("location")).toBe("/?auth=denied");
  expect((await request("/api/admin/overview", sessionWithBothRoles)).status).toBe(401);
});

test("only an authenticated page visit updates that user's visit date", async () => {
  const base = "http://127.0.0.1:5173";
  const config = {
    ...authConfig({ DEV_AUTH: "1", APP_ORIGIN: base }, true),
    getDatabase: () => db,
  };
  const request = (path: string, init?: RequestInit) =>
    handleRequest(new Request(base + path, init), config);
  const login = async (as: "admin" | "user") => {
    const response = await request(`/api/auth/dev?as=${as}`);
    expect(response.status).toBe(302);
    return response.headers.getSetCookie()[0].split(";")[0];
  };
  const adminCookie = await login("admin");
  let userCookie = await login("user");
  const bootstrap = await request("/api/bootstrap", { headers: { Cookie: userCookie } });
  const userId = (await bootstrap.json()).user.id;
  const legacyDate = "2025-01-01T10:00:00.000Z";
  await db.execute({ sql: "UPDATE users SET last_login_at = ? WHERE id = ?", args: [legacyDate, userId] });

  async function overview(): Promise<AdminOverview> {
    const response = await request("/api/admin/overview", { headers: { Cookie: adminCookie } });
    expect(response.status).toBe(200);
    return response.json();
  }

  userCookie = await login("user");
  await request("/api/bootstrap", { headers: { Cookie: userCookie } });
  expect((await request("/api/visit", { method: "POST" })).status).toBe(204);
  expect((await request("/api/visit", {
    method: "POST",
    headers: { Cookie: userCookie, Origin: "https://other.invalid" },
  })).status).toBe(403);
  const before = await overview();
  expect(before.users.find((user) => user.id === userId)?.lastVisitAt).toBe(legacyDate);

  const startedAt = Date.now();
  const visit = await request("/api/visit", {
    method: "POST",
    headers: { Cookie: userCookie, Origin: base },
  });
  expect(visit.status).toBe(204);
  const after = await overview();
  const lastVisitAt = after.users.find((user) => user.id === userId)?.lastVisitAt;
  expect(Date.parse(lastVisitAt ?? "")).toBeGreaterThanOrEqual(startedAt);
  expect(after.users.filter((user) => user.id !== userId)).toEqual(before.users.filter((user) => user.id !== userId));

  await request("/api/bootstrap", { headers: { Cookie: userCookie } });
  expect((await overview()).users.find((user) => user.id === userId)?.lastVisitAt).toBe(lastVisitAt);
});

test("admin can move an ornament on the tree and reset it", async () => {
  const user = await db.execute(
    "INSERT INTO users (discord_id, username, display_name) VALUES ('spot-target', 'spot-user', 'Тестовый Автор')",
  );
  const userId = Number(user.lastInsertRowid);
  const wish = await db.execute({
    sql: "INSERT INTO wishes (user_id, text, color, shape, slot) VALUES (?, ?, ?, ?, ?)",
    args: [userId, "Проверка места", "#f6c453", "ball", 9001],
  });
  const wishId = Number(wish.lastInsertRowid);
  const base = "http://127.0.0.1:5173";
  const config = {
    ...authConfig({ DEV_AUTH: "1", APP_ORIGIN: base }, true),
    getDatabase: () => db,
  };
  const login = async (as: "admin" | "guest") => {
    const res = await handleRequest(new Request(`${base}/api/auth/dev?as=${as}&next=/admin`), config);
    expect(res.status).toBe(302);
    return res.headers.getSetCookie()[0].split(";")[0];
  };
  const adminCookie = await login("admin");
  const put = (cookie: string | null, body: unknown, origin = base) =>
    handleRequest(
      new Request(`${base}/api/admin/wishes/${wishId}/spot`, {
        method: "PUT",
        headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}) },
        body: JSON.stringify(body),
      }),
      config,
    );

  expect((await put(null, { spot: null })).status).toBe(401);
  expect((await put(await login("guest"), { spot: { t: 0.5, angle: 0 } })).status).toBe(403);
  expect((await put(adminCookie, { spot: null }, "https://evil.example")).status).toBe(403);
  expect((await put(adminCookie, {})).status).toBe(400);
  expect((await put(adminCookie, { spot: { t: 1.5, angle: 0 } })).status).toBe(400);

  const saved = await put(adminCookie, { spot: { t: 0.25, angle: 7.5 } });
  expect(saved.status).toBe(200);
  const savedBody = await saved.json();
  expect(savedBody.ok).toBe(true);
  expect(savedBody.spot.t).toBe(0.25);
  expect(savedBody.spot.angle).toBeCloseTo(7.5 - Math.PI * 2);

  const row = await db.execute({
    sql: "SELECT spot_t, spot_angle FROM wishes WHERE id = ?",
    args: [wishId],
  });
  expect(Number(row.rows[0].spot_t)).toBe(0.25);
  expect(Number(row.rows[0].spot_angle)).toBeCloseTo(7.5 - Math.PI * 2);
  const audit = await db.execute(
    "SELECT target FROM audit_log WHERE action = 'wish.spot' ORDER BY id DESC LIMIT 1",
  );
  expect(audit.rows[0].target).toBe(`wish#${wishId}`);

  expect((await put(adminCookie, { spot: null })).status).toBe(200);
  const reset = await db.execute({
    sql: "SELECT spot_t, spot_angle FROM wishes WHERE id = ?",
    args: [wishId],
  });
  expect(reset.rows[0].spot_t).toBeNull();
  expect(reset.rows[0].spot_angle).toBeNull();

  const missing = await handleRequest(
    new Request(`${base}/api/admin/wishes/999999/spot`, {
      method: "PUT",
      headers: { Origin: base, Cookie: adminCookie },
      body: JSON.stringify({ spot: null }),
    }),
    config,
  );
  expect(missing.status).toBe(404);
});

test("an administrator cannot ban themselves or another administrator", async () => {
  const base = "http://127.0.0.1:5173";
  const config = {
    ...authConfig({ DEV_AUTH: "1", APP_ORIGIN: base }, true),
    getDatabase: () => db,
  };
  const otherAdmin = await db.execute(
    `INSERT INTO users (discord_id, username, display_name, is_admin)
     VALUES ('ban-target-admin', 'other-admin', 'Другой администратор', 1)`,
  );
  const otherAdminId = Number(otherAdmin.lastInsertRowid);
  const login = await handleRequest(new Request(`${base}/api/auth/dev?as=admin`), config);
  expect(login.status).toBe(302);
  const cookie = login.headers.getSetCookie()[0].split(";")[0];
  const request = (path: string, init?: RequestInit) => handleRequest(new Request(base + path, {
    ...init,
    headers: { Cookie: cookie, Origin: base },
  }), config);
  const readOverview = async (): Promise<AdminOverview> => {
    const response = await request("/api/admin/overview");
    expect(response.status).toBe(200);
    return response.json();
  };
  const before = await readOverview();
  expect(before.currentUserId).toBe(before.users.find((user) => user.discordId === "dev-admin")?.id);
  const ban = (id: number) => request(`/api/admin/users/${id}/ban`, {
    method: "POST",
    body: JSON.stringify({ ban: true }),
  });
  expect((await ban(before.currentUserId)).status).toBe(400);
  expect((await ban(otherAdminId)).status).toBe(403);

  const after = await readOverview();
  expect(after.users).toEqual(before.users);
  expect(after.audit).toEqual(before.audit);
});

test("a failed SQL script rolls back its schema changes", async () => {
  await expect(writeTransaction(db, (tx) => tx.executeMultiple("CREATE TABLE incomplete_migration (id INTEGER); INSERT INTO missing_table VALUES (1);"))).rejects.toThrow();
  const result = await db.execute("SELECT name FROM sqlite_schema WHERE name = 'incomplete_migration'");
  expect(result.rows).toHaveLength(0);
});

test("bootstrap lists and counts only public wishes from the square", async () => {
  const config = {
    ...authConfig({ DEV_AUTH: "1", APP_ORIGIN: appOrigin }, true),
    getDatabase: () => db,
  };
  const bootstrap = async () => {
    const res = await handleRequest(new Request(`${appOrigin}/api/bootstrap`), config);
    expect(res.status).toBe(200);
    return (await res.json()) as Bootstrap;
  };

  const before = await bootstrap();
  const grant = (discordId: string) =>
    db.execute({
      sql: "INSERT INTO users (discord_id, username, display_name) VALUES (?, ?, 'Тест Статистики')",
      args: [discordId, discordId],
    });
  const treeUser = await grant("stats-tree-user");
  await db.execute({
    sql: "INSERT INTO wishes (user_id, text, color, shape, slot) VALUES (?, 'Дерево', '#f6c453', 'ball', 99001)",
    args: [Number(treeUser.lastInsertRowid)],
  });
  const roomUser = await grant("stats-room-user");
  await db.execute({
    sql: "INSERT INTO room_wishes (user_id, nickname, text) VALUES (?, 'Комната', 'Комнатное желание')",
    args: [Number(roomUser.lastInsertRowid)],
  });
  const hiddenUser = await grant("stats-hidden-user");
  await db.execute({
    sql: "INSERT INTO wishes (user_id, text, color, shape, slot, hidden) VALUES (?, 'Скрытое', '#f6c453', 'ball', 99002, 1)",
    args: [Number(hiddenUser.lastInsertRowid)],
  });

  const after = await bootstrap();
  expect(after.wishes).toEqual([...before.wishes, expect.objectContaining({ text: "Дерево" })]);
  expect(after.stats.wishes).toBe(before.stats.wishes + 1);
  expect(after.stats.people).toBe(before.stats.people + 1);
  expect(after).not.toHaveProperty("roomWishes");
  expect(after).not.toHaveProperty("myRoomWish");
});
