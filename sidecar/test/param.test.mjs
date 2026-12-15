import assert from 'node:assert/strict';
import http from 'node:http';
import { GEMINI_LIVE_MODEL, GeminiLiveSession, buildLiveSetup } from '../gemini-live.mjs';
import { createPkcePair } from '../google-connect.mjs';
import { saysGoodbye, wantsLive } from '../live.mjs';
import { createParamServer } from '../server.mjs';
import { loadParamSkills, skillsPromptBlock } from '../skills-loader.mjs';
import { DEFAULT_WAKE_NAME } from '../wakename.mjs';

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, json: JSON.parse(body) }));
    }).on('error', reject);
  });
}

async function run() {
  const skills = loadParamSkills();
  assert.equal(skills.length, 7);
  assert.ok(skillsPromptBlock(skills).includes('youtube-research'));
  assert.ok(skillsPromptBlock(skills).includes('google-ecosystem-connect'));

  assert.equal(DEFAULT_WAKE_NAME, 'Param');
  assert.equal(wantsLive('परम बोलूया'), true);
  assert.equal(wantsLive('start gemini live'), true);
  assert.equal(saysGoodbye('बाय परम'), true);

  const setup = buildLiveSetup();
  assert.equal(setup.setup.model, `models/${GEMINI_LIVE_MODEL}`);
  assert.equal(createPkcePair().method, 'S256');
  assert.equal(typeof GeminiLiveSession, 'function');

  const srv = createParamServer({ port: 0, openUrl: () => {} });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address();
  try {
    const st = await getJson(`http://127.0.0.1:${port}/api/status`);
    assert.equal(st.status, 200);
    assert.equal(st.json.name, 'Param');
    assert.equal(st.json.skills.length, 7);

    const cfg = await getJson(`http://127.0.0.1:${port}/api/live/config`);
    assert.equal(cfg.status, 200);
    assert.ok(cfg.json.systemInstruction.includes('परम'));
    assert.ok(cfg.json.googleToolNames.includes('google_drive_search'));
    assert.ok(cfg.json.googleToolNames.includes('google_youtube_search'));
  } finally {
    srv.close();
  }

  console.log('PARAM-AI ULTRA-LITE SUITE PASSED (7 skills, Gemini Live, Google Connect, HTTP bridge)');
}

run().catch((e) => { console.error(e); process.exit(1); });
