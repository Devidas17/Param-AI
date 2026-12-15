// Ultra-Lite Param-AI local bridge server (Node 22+ built-ins only — zero npm bloat).
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEMINI_LIVE_DEFAULT_VOICE, GEMINI_LIVE_MODEL, GEMINI_LIVE_MODELS, PARAM_LIVE_INSTRUCTION } from './gemini-live.mjs';
import { createGoogleTools, disconnectGoogleAccount, getGoogleAccountStatus, startGoogleOAuth } from './google-connect.mjs';
import { loadParamSkills, skillsPromptBlock } from './skills-loader.mjs';
import { DEFAULT_WAKE_NAME } from './wakename.mjs';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const UI_DIR = path.resolve(__dir, '..', 'ui');
const PORT = Number(process.env.PARAM_PORT ?? 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  execFile(cmd, args, () => {});
}

async function readJsonBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}

function json(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

export function createParamServer({ port = PORT, openUrl = openBrowser } = {}) {
  const skills = loadParamSkills();
  const googleToolMap = Object.fromEntries(createGoogleTools({ openBrowser: openUrl }).map((t) => [t.name, t]));

  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);

    if (u.pathname === '/api/status' && req.method === 'GET') {
      return json(res, 200, {
        name: DEFAULT_WAKE_NAME,
        geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
        googleOAuthConfigured: Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID),
        google: getGoogleAccountStatus(),
        models: GEMINI_LIVE_MODELS,
        defaultModel: GEMINI_LIVE_MODEL,
        defaultVoice: GEMINI_LIVE_DEFAULT_VOICE,
        skills: skills.map(({ slug, name, description }) => ({ slug, name, description })),
      });
    }

    if (u.pathname === '/api/live/config' && req.method === 'GET') {
      return json(res, 200, {
        model: process.env.PARAM_LIVE_MODEL ?? GEMINI_LIVE_MODEL,
        voice: process.env.PARAM_VOICE ?? GEMINI_LIVE_DEFAULT_VOICE,
        apiKey: process.env.GEMINI_API_KEY ?? '',
        systemInstruction: PARAM_LIVE_INSTRUCTION + skillsPromptBlock(skills),
        googleToolNames: Object.keys(googleToolMap),
      });
    }

    if (u.pathname === '/api/google/connect' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const result = await startGoogleOAuth({
          clientId: body.clientId || process.env.GOOGLE_OAUTH_CLIENT_ID,
          clientSecret: body.clientSecret || process.env.GOOGLE_OAUTH_CLIENT_SECRET || '',
          openBrowser: openUrl,
        });
        return json(res, 200, result);
      } catch (e) {
        return json(res, 400, { ok: false, error: String(e?.message ?? e) });
      }
    }

    if (u.pathname === '/api/google/disconnect' && req.method === 'POST') {
      disconnectGoogleAccount();
      return json(res, 200, { connected: false });
    }

    if (u.pathname === '/api/google/tool' && req.method === 'POST') {
      try {
        const { name, args = {} } = await readJsonBody(req);
        const tool = googleToolMap[name];
        if (!tool) return json(res, 404, { error: `Unknown Google tool: ${name}` });
        const result = await tool.execute(args);
        return json(res, 200, { ok: true, result });
      } catch (e) {
        return json(res, 400, { ok: false, error: String(e?.message ?? e) });
      }
    }

    const rel = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\/+/, '');
    const file = path.resolve(UI_DIR, rel);
    if (!file.startsWith(UI_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(file);
    res.writeHead(200, { 'content-type': MIME[ext] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });

  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const srv = createParamServer({ port: PORT });
  srv.listen(PORT, '127.0.0.1', () => {
    console.log(`Param (परम) ready at http://127.0.0.1:${PORT}`);
  });
}
