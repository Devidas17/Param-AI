// Param (परम) Frontend — Holographic Gyroscope + Real-time Gemini Live WebSocket + Live Screen + Google Connect
const WS_URL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';

const $ = (id) => document.getElementById(id);
const canvas = $('gyro'), ctx = canvas.getContext('2d');
const state = { t: 0, dt: 0.016, spin: 0, mode: 'idle', look: [0, 0], happy: 0, voice: null, heard: 0, open: 1, sq: 0, wide: 0, dizzy: 0, sleepy: 0, reduced: false };

let ws = null, micStream = null, micCtx = null, screenStream = null, screenTimer = null;
let playCtx = null, nextPlayTime = 0, liveCfg = null;

function appendLog(who, text) {
  if (!text?.trim()) return;
  const div = document.createElement('div');
  div.className = who === 'you' ? 'u' : 'p';
  div.textContent = `${who === 'you' ? 'तुम्ही' : 'परम'}: ${text}`;
  $('log').appendChild(div);
  $('log').scrollTop = $('log').scrollHeight;
}

let lastTs = performance.now();
function loop(now) {
  state.dt = Math.min(0.05, (now - lastTs) / 1000);
  state.t += state.dt;
  lastTs = now;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  window.Roamie?.jarvis?.body({ ctx }, 180, 180, 145, state);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

async function refreshStatus() {
  const [st, cfg] = await Promise.all([
    fetch('/api/status').then((r) => r.json()),
    fetch('/api/live/config').then((r) => r.json()),
  ]);
  liveCfg = cfg;
  const savedKey = localStorage.getItem('param_gemini_key') || cfg.apiKey || '';
  if (savedKey) $('apiKey').value = savedKey;
  $('btnGoogle').textContent = st.google?.connected ? `Google: ${st.google.email || 'Connected'}` : 'Connect Google';
  $('skills').innerHTML = (st.skills || []).map((s) => `<span>${s.name}</span>`).join('');
}

function playPcm24k(base64) {
  if (!playCtx) playCtx = new AudioContext({ sampleRate: 24000 });
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const i16 = new Int16Array(bytes.buffer);
  const f32 = new Float32Array(i16.length);
  for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768;
  const buf = playCtx.createBuffer(1, f32.length, 24000);
  buf.getChannelData(0).set(f32);
  const src = playCtx.createBufferSource();
  src.buffer = buf;
  src.connect(playCtx.destination);
  const start = Math.max(playCtx.currentTime, nextPlayTime);
  src.start(start);
  nextPlayTime = start + buf.duration;
  state.mode = 'talk';
}

async function startMic() {
  micStream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  micCtx = new AudioContext({ sampleRate: 16000 });
  const src = micCtx.createMediaStreamSource(micStream);
  const proc = micCtx.createScriptProcessor(4096, 1, 1);
  proc.onaudioprocess = (e) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const f32 = e.inputBuffer.getChannelData(0);
    const i16 = new Int16Array(f32.length);
    for (let i = 0; i < f32.length; i++) i16[i] = Math.max(-32768, Math.min(32767, Math.round(f32[i] * 32767)));
    const bytes = new Uint8Array(i16.buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    ws.send(JSON.stringify({ realtimeInput: { audio: { data: btoa(bin), mimeType: 'audio/pcm;rate=16000' } } }));
  };
  src.connect(proc);
  proc.connect(micCtx.destination);
}

function stopLive() {
  if (screenTimer) { clearInterval(screenTimer); screenTimer = null; }
  screenStream?.getTracks().forEach((t) => t.stop()); screenStream = null;
  micStream?.getTracks().forEach((t) => t.stop()); micStream = null;
  micCtx?.close(); micCtx = null;
  ws?.close(); ws = null;
  state.mode = 'idle';
  $('btnLive').classList.remove('active');
  $('btnLive').textContent = 'Start Gemini Live';
  $('btnScreen').classList.remove('active');
  $('statusPill').textContent = 'Ready';
}

async function toggleLive() {
  if (ws) return stopLive();
  const key = $('apiKey').value.trim();
  if (!key) return alert('कृपया Google AI Studio API Key टाका.');
  localStorage.setItem('param_gemini_key', key);

  $('statusPill').textContent = 'Connecting...';
  ws = new WebSocket(`${WS_URL}?key=${encodeURIComponent(key)}`);
  ws.onopen = () => {
    ws.send(JSON.stringify({
      setup: {
        model: `models/${liveCfg?.model || 'gemini-3.8-live'}`,
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: liveCfg?.voice || 'Charon' } } },
        },
        systemInstruction: { parts: [{ text: liveCfg?.systemInstruction || 'You are Param.' }] },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        tools: [{ googleSearch: {} }],
      },
    }));
  };
  ws.onmessage = async (ev) => {
    const raw = ev.data instanceof Blob ? await ev.data.text() : ev.data;
    const msg = JSON.parse(raw);
    if (msg.setupComplete) {
      $('statusPill').textContent = 'Gemini Live ON';
      $('btnLive').classList.add('active');
      $('btnLive').textContent = 'Stop Gemini Live';
      state.mode = 'listen';
      await startMic().catch((e) => appendLog('param', `Mic error: ${e.message}`));
      return;
    }
    const sc = msg.serverContent;
    if (!sc) return;
    if (sc.interrupted) { nextPlayTime = 0; state.mode = 'listen'; }
    if (sc.inputTranscription?.text) appendLog('you', sc.inputTranscription.text);
    if (sc.outputTranscription?.text) appendLog('param', sc.outputTranscription.text);
    for (const p of sc.modelTurn?.parts ?? []) {
      if (p.inlineData?.data && String(p.inlineData.mimeType || '').startsWith('audio/')) playPcm24k(p.inlineData.data);
    }
    if (sc.turnComplete) state.mode = 'listen';
  };
  ws.onclose = () => stopLive();
  ws.onerror = () => { $('statusPill').textContent = 'Error'; stopLive(); };
}

async function toggleScreen() {
  if (screenStream) {
    clearInterval(screenTimer); screenTimer = null;
    screenStream.getTracks().forEach((t) => t.stop()); screenStream = null;
    $('btnScreen').classList.remove('active');
    return;
  }
  if (!ws || ws.readyState !== WebSocket.OPEN) return alert('आधी Start Gemini Live सुरू करा.');
  screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 2 } });
  const video = document.createElement('video');
  video.srcObject = screenStream;
  await video.play();
  const c = document.createElement('canvas');
  $('btnScreen').classList.add('active');
  screenTimer = setInterval(() => {
    if (!ws || ws.readyState !== WebSocket.OPEN || !video.videoWidth) return;
    c.width = Math.min(1280, video.videoWidth);
    c.height = Math.round((c.width / video.videoWidth) * video.videoHeight);
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/jpeg', 0.7).split(',')[1];
    ws.send(JSON.stringify({ realtimeInput: { video: { data, mimeType: 'image/jpeg' } } }));
  }, 1500);
}

$('btnLive').onclick = toggleLive;
$('btnScreen').onclick = toggleScreen;
$('btnGoogle').onclick = async () => {
  $('statusPill').textContent = 'Google Sign-In...';
  const r = await fetch('/api/google/connect', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then((x) => x.json());
  if (r.error) alert(r.error);
  await refreshStatus();
  $('statusPill').textContent = 'Ready';
};
$('btnSend').onclick = () => {
  const txt = $('textIn').value.trim();
  if (!txt || !ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ realtimeInput: { text: txt } }));
  appendLog('you', txt);
  $('textIn').value = '';
};
$('textIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnSend').click(); });

refreshStatus();
