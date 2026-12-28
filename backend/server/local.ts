import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { parseEnv } from 'node:util';
import { handleRequest } from './api.ts';
import { authConfig } from './config.ts';
import { localDatabase } from './local-database.ts';

const host = '127.0.0.1';
const port = 8787;

async function readLocalEnv(): Promise<NodeJS.ProcessEnv> {
  const contents = await readFile('.env', 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  return { ...parseEnv(contents), ...process.env };
}

const vars = await readLocalEnv();
authConfig(vars, true);
const db = localDatabase(vars.LOCAL_DATABASE_PATH?.trim() || undefined);

const server = createServer(async (req, res) => {
  try {
    const method = req.method ?? 'GET';
    const headers = new Headers();
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      headers.append(req.rawHeaders[i], req.rawHeaders[i + 1]);
    }
    const origin = new URL(`http://${req.headers.host ?? `${host}:${port}`}`);
    const target = req.url ?? '/';
    if (!target.startsWith('/') || target.startsWith('//') || target.includes('\\')) {
      res.writeHead(400, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'Invalid request target' }));
      return;
    }
    const request = new Request(new URL(origin.origin + target), {
      method,
      headers,
      ...(method !== 'GET' && method !== 'HEAD'
        ? { body: Readable.toWeb(req), duplex: 'half' }
        : {}),
    });
    const config = authConfig(await readLocalEnv(), true);
    const response = await handleRequest(request, { ...config, getDatabase: () => db });
    for (const [name, value] of response.headers) {
      if (name !== 'set-cookie') res.setHeader(name, value);
    }
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader('Set-Cookie', cookies);
    res.statusCode = response.status;
    if (response.body) {
      await pipeline(Readable.fromWeb(response.body), res);
    } else {
      res.end();
    }
  } catch (error) {
    console.error('Local HTTP request failed', error);
    if (res.headersSent) {
      res.destroy();
    } else {
      res.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'Local HTTP request failed' }));
    }
  }
});

server.once('close', () => db.close());
server.listen(port, host, () => console.log(`Wish Tree API at http://${host}:${port}`));
