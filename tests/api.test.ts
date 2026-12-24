import { readdir, readFile } from "node:fs/promises";
import { createClient } from "@libsql/client";
import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { handleRequest } from "../server/api.ts";
import { authConfig } from "../server/config.ts";
import { writeTransaction } from "../server/database.ts";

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
  const { default: api } = await import("../api/index.ts");
  const request = (path: string, init?: RequestInit) => api.fetch(new Request(appOrigin + path, init));

  for (const path of ["/api/health", "/api/index?__wt_path=health"]) {
    const res = await request(path);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("strict-transport-security")).toContain("max-age=");
  }
  for (const path of ["/api/auth/dev?as=admin", "/api/index?__wt_path=auth%2Fdev&as=admin"]) {
    const res = await request(path);
    expect(res.status).toBe(404);
    expect(res.headers.getSetCookie()).toEqual([]);
  }
  const callback = await request("/api/index?__wt_path=auth%2Fcallback&code=sample&state=sample");
  expect(callback.headers.get("location")).toBe("/?auth=error");
  for (const path of ["/api/wishes/me", "/api/index?__wt_path=room-wishes%2Fme"]) {
    for (const method of ["PUT", "DELETE"]) {
      const res = await request(path, { method, headers: { Cookie: "wt_guest=legacy" } });
      expect(res.status).toBe(401);
      expect(res.headers.getSetCookie()).toEqual([]);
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

test("a failed SQL script rolls back its schema changes", async () => {
  await expect(writeTransaction(db, (tx) => tx.executeMultiple("CREATE TABLE incomplete_migration (id INTEGER); INSERT INTO missing_table VALUES (1);"))).rejects.toThrow();
  const result = await db.execute("SELECT name FROM sqlite_schema WHERE name = 'incomplete_migration'");
  expect(result.rows).toHaveLength(0);
});
