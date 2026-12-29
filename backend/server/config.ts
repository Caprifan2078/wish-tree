import type { Client } from '@libsql/client/web';

export function isLoopbackHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

function parseRoleIds(value = ""): string[] {
  return value.split(",").map((id) => id.trim()).filter(Boolean);
}

export function authConfig(vars: NodeJS.ProcessEnv, local = false) {
  const value = vars.APP_ORIGIN?.trim() || "";
  const origin = URL.parse(value);
  if (value && (!origin || origin.origin !== value || (origin.protocol !== "https:" && !(local && origin.protocol === "http:" && isLoopbackHost(origin.hostname))))) {
    throw new Error("APP_ORIGIN must be an exact HTTPS origin, or an HTTP loopback origin for local development");
  }
  return {
    appOrigin: origin?.origin,
    devAuth: local && vars.DEV_AUTH === "1",
    discordClientId: vars.DISCORD_CLIENT_ID?.trim(),
    discordClientSecret: vars.DISCORD_CLIENT_SECRET?.trim(),
    discordGuildId: vars.DISCORD_GUILD_ID?.trim(),
    discordRoleIds: parseRoleIds(vars.DISCORD_ROLE_IDS),
    adminRoleIds: parseRoleIds(vars.ADMIN_ROLE_IDS),
  };
}

export interface ApiEnv extends ReturnType<typeof authConfig> {
  getDatabase: () => Client;
}
