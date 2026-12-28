import { handleRequest } from '../backend/server/api.ts';
import { authConfig } from '../backend/server/config.ts';
import { tursoDatabase } from '../backend/server/turso.ts';

const env = { ...authConfig(process.env), getDatabase: tursoDatabase };

export default {
  fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    // Vercel may expose the incoming pathname or the rewrite destination.
    if (url.pathname === '/api/index') {
      const routes = url.searchParams.getAll('__wt_path');
      const route = routes[0];
      if (routes.length === 1 && route && /^[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?$/.test(route)) {
        url.pathname = `/api/${route}`;
      }
      url.searchParams.delete('__wt_path');
    }
    return handleRequest(request, env, url);
  },
};
