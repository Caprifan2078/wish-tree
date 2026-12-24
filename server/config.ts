export function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

export function authConfig(vars: NodeJS.ProcessEnv, local = false) {
  const value = vars.APP_ORIGIN?.trim() || '';
  const origin = URL.parse(value);
  if (value && (!origin || origin.origin !== value
    || (origin.protocol !== 'https:' && !(local && origin.protocol === 'http:' && isLoopbackHost(origin.hostname))))) {
    throw new Error('APP_ORIGIN must be an exact HTTPS origin, or an HTTP loopback origin for local development');
  }
  return {
    appOrigin: origin?.origin,
    devAuth: local && vars.DEV_AUTH === '1',
    discordOAuthEnabled: vars.DISCORD_OAUTH_ENABLED?.trim() === 'true',
    discordClientId: vars.DISCORD_CLIENT_ID?.trim(),
    discordClientSecret: vars.DISCORD_CLIENT_SECRET?.trim(),
    discordGuildId: vars.DISCORD_GUILD_ID?.trim(),
    discordRoleIds: vars.DISCORD_ROLE_ID,
    adminRoleIds: vars.ADMIN_ROLE_IDS,
  };
}
