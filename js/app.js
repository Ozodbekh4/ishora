/* ============================================================
   app.js — interfeys va umumiy mantiq
   ============================================================ */

import { LANGS, t, initLang, setLang, getLang, applyI18n, speechLangs } from './i18n.js';
import { CATEGORIES, ALPHABET, allPhrases } from './vocabulary.js';
import { Recognizer, SampleCollector, packVec, unpackVec } from './recognizer.js';
import { Keyboard } from './keyboard.js';
import { BuiltinRecognizer, BUILTINS, defaultMap } from './builtin.js';
import { HAND_ICONS } from './handicons.js';
import { GROUPS, ORDER, loadLugat, findWord, searchWords } from './lugat.js';
import { UzslEngine, prettyLabel, signVideo, UZSL_SIGNS } from './uzsl.js';
import * as store from './storage.js';

/* ------------------------------------------------------------
   HOLAT
   ------------------------------------------------------------ */
const S = {
  settings: store.readSettings(),
  profiles: [],
  profileId: null,
  gestures: [], // xotiradagi (unpack qilingan) ishoralar
  customPhrases: [], // foydalanuvchi qo'shgan iboralar
  camera: { on: false, stream: null, loading: false },
  hands: null,
  lastHands: [],
  fps: 0,
  screen: 'say', // 'say' (kundalik) | 'setup' (sozlash)
  panelsClosed: true,
  tab: 'quick',
  mode: 'vocab', // 'vocab' | 'alpha' | 'all'
  text: '',
  lastHandSeen: 0,
  training: null, // o'rgatish ustasi holati
  series: null, // ketma-ket o'rgatish holati
  keyboard: null,
  builtin: new BuiltinRecognizer(),
  uzsl: null, // UzSL rejimi dvigateli (faqat so'ralganda yuklanadi)
  builtinMap: {},
  recognizer: new Recognizer(),
};

/* ------------------------------------------------------------
   DOM
   ------------------------------------------------------------ */
const $ = (id) => document.getElementById(id);
const el = {};
[
  'profileSelect', 'langSelect', 'stage', 'stageWrap', 'video', 'overlay', 'stageEmpty', 'stageMsg',
  'statusDot', 'detectLabel', 'detectSub', 'ringBar', 'ringIcon', 'confRing',
  'camToggle', 'mirrorView', 'fpsLabel', 'tabPill', 'vocabFill',
  'outText', 'btnSpeak', 'btnCopy', 'btnSpace', 'btnBack', 'btnClear', 'emptyHint',
  'tabs', 'vocabList', 'vocabProgress', 'newPhrase', 'btnAddPhrase', 'quickGrid',
  'alphaGrid', 'scriptSelect', 'trainSteps', 'trainBody', 'setBody', 'helpBody', 'kbBody',
  'toasts', 'confirmModal', 'confirmText', 'confirmYes', 'confirmNo', 'modeSelect', 'baseList',
  'watchPanel', 'camCall', 'camCallBtn',
].forEach((k) => (el[k] = $(k)));

const ctx = el.overlay.getContext('2d');

/* ------------------------------------------------------------
   KICHIK YORDAMCHILAR
   ------------------------------------------------------------ */

function toast(msg, kind) {
  const d = document.createElement('div');
  d.className = 'toast' + (kind ? ' ' + kind : '');
  d.textContent = msg;
  el.toasts.appendChild(d);
  setTimeout(() => d.remove(), 3200);
}

let confirmResolve = null;
function confirmAsk(text) {
  el.confirmText.textContent = text;
  el.confirmModal.hidden = false;
  el.confirmYes.focus();
  return new Promise((res) => (confirmResolve = res));
}
el.confirmYes.addEventListener('click', () => {
  el.confirmModal.hidden = true;
  confirmResolve && confirmResolve(true);
});
el.confirmNo.addEventListener('click', () => {
  el.confirmModal.hidden = true;
  confirmResolve && confirmResolve(false);
});
el.confirmModal.addEventListener('click', (e) => {
  if (e.target === el.confirmModal) {
    el.confirmModal.hidden = true;
    confirmResolve && confirmResolve(false);
  }
});

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ------------------------------------------------------------
   OVOZ (TTS)
   ------------------------------------------------------------ */

let voices = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices() || [];
}
if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = () => {
    loadVoices();
    if (S.tab === 'set') renderSettings();
  };
}

/** Eng mos ovozni tanlaydi.
 *  Diqqat: yangi o'zbek alifbosidagi ö, ğ, ş, ç harflari turk alifbosi
 *  bilan bir xil — shuning uchun turk ovozi o'zbekchani ancha to'g'ri o'qiydi. */
function pickVoice() {
  if (!voices.length) return null;
  const want = S.settings.voiceURI;
  if (want) {
    const v = voices.find((x) => x.voiceURI === want);
    if (v) return v;
  }
  for (const pref of speechLangs()) {
    const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(pref.slice(0, 2).toLowerCase()) && x.lang.toLowerCase() === pref.toLowerCase());
    if (v) return v;
  }
  for (const pref of speechLangs()) {
    const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(pref.slice(0, 2).toLowerCase()));
    if (v) return v;
  }
  return voices[0] || null;
}

function speak(text) {
  if (!text || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    u.rate = S.settings.rate || 1;
    speechSynthesis.speak(u);
  } catch (e) {
    /* ovoz bo'lmasligi mumkin — ishlashga xalal bermaydi */
  }
}

/* ------------------------------------------------------------
   MATN BUFERI
   ------------------------------------------------------------ */

/* Matn so'zlarga bo'lib chiziladi: shu bilan yangi kelgan so'zni
   alohida jonlantirish mumkin bo'ladi. landFrom — shu indeksdan
   keyingi so'zlar "kelib tushadi". */
function renderText(landFrom) {
  el.outText.dataset.ph = t('text.placeholder');
  const words = S.text.split(/(\s+)/);
  el.outText.innerHTML = '';
  let wi = 0;
  for (const part of words) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      el.outText.appendChild(document.createTextNode(part));
      continue;
    }
    const sp = document.createElement('span');
    sp.className = 'w';
    sp.textContent = part;
    if (landFrom != null && wi >= landFrom && S.settings.effects !== 'off') {
      sp.classList.add('land');
    }
    el.outText.appendChild(sp);
    wi++;
  }
  el.outText.scrollTop = el.outText.scrollHeight;
}

function wordCount(str) {
  return str.split(/\s+/).filter(Boolean).length;
}

function appendPhrase(text) {
  const before = wordCount(S.text);
  const sep = S.text && !/[\s\n]$/.test(S.text) ? ' ' : '';
  S.text += sep + text + ' ';
  renderText(before);
}

function appendLetter(ch) {
  S.text += ch;
  renderText();
}

function addSpace() {
  if (S.text && !/\s$/.test(S.text)) S.text += ' ';
  renderText();
}

function backspace() {
  // oxirgi so'zni emas, oxirgi belgini o'chiradi (surrogat juftliklarni hisobga olib)
  S.text = Array.from(S.text).slice(0, -1).join('');
  renderText();
}

el.btnSpace.addEventListener('click', addSpace);
el.btnBack.addEventListener('click', backspace);
el.btnClear.addEventListener('click', async () => {
  if (!S.text) return;
  if (await confirmAsk(t('text.clearAsk'))) {
    S.text = '';
    renderText();
  }
});
el.btnSpeak.addEventListener('click', () => speak(S.text.trim()));
el.btnCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(S.text.trim());
    toast(t('text.copied'), 'ok');
  } catch (e) {
    const r = document.createRange();
    r.selectNodeContents(el.outText);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    toast(t('text.copied'), 'ok');
  }
});

document.addEventListener('keydown', (e) => {
  if (/input|textarea|select/i.test(e.target.tagName)) return;
  if (e.key === 'Backspace') {
    e.preventDefault();
    backspace();
  } else if (e.key === ' ') {
    e.preventDefault();
    addSpace();
  }
});

/* ------------------------------------------------------------
   KAMERA VA MODEL
   ------------------------------------------------------------ */

const CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function setStatus(kind, msg) {
  el.statusDot.dataset.s = kind;
  if (msg != null) el.stageMsg.textContent = msg;
}

async function createHands() {
  if (S.hands) return S.hands;
  if (typeof Hands === 'undefined') {
    throw new Error('MediaPipe kutubxonasi yuklanmadi (vendor/mediapipe papkasini tekshiring)');
  }
  const h = new Hands({ locateFile: (f) => 'vendor/mediapipe/' + f });
  h.setOptions({
    maxNumHands: 2,
    modelComplexity: S.settings.modelQuality === 'lite' ? 0 : 1,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.55,
    selfieMode: false,
  });
  h.onResults(onResults);
  await h.initialize();
  S.hands = h;
  return h;
}

async function startCamera() {
  if (S.camera.on || S.camera.loading) return;
  S.camera.loading = true;
  el.camToggle.disabled = true;

  if (!window.isSecureContext) {
    setStatus('err', t('cam.insecure'));
    toast(t('cam.insecure'), 'err');
    S.camera.loading = false;
    el.camToggle.disabled = false;
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus('err', t('cam.noCam'));
    S.camera.loading = false;
    el.camToggle.disabled = false;
    return;
  }

  try {
    setStatus('wait', t('cam.loading'));
    await createHands();

    setStatus('wait', t('cam.starting'));
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false,
    });
    S.camera.stream = stream;
    el.video.srcObject = stream;
    await el.video.play();

    el.overlay.width = el.video.videoWidth || 960;
    el.overlay.height = el.video.videoHeight || 720;

    S.camera.on = true;
    if (!S.settings.autoCamera) S.settings.autoCamera = store.setSetting('autoCamera', true);
    document.body.classList.add('listening');
    el.watchPanel.classList.remove('cam-off');
    el.camCall.classList.remove('on');
    el.stageWrap.classList.add('live');
    el.stageEmpty.style.display = 'none';
    el.camToggle.textContent = t('cam.stop');
    setStatus('ready');
    loop();
    if (isUzsl()) ensureUzsl();
  } catch (e) {
    const name = e && e.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      setStatus('err', t('cam.denied'));
      toast(t('cam.denied'), 'err');
    } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      setStatus('err', t('cam.noCam'));
      toast(t('cam.noCam'), 'err');
    } else {
      setStatus('err', t('cam.failed') + ' ' + (e && e.message ? e.message : ''));
      toast(t('cam.failed') + ' ' + (e && e.message ? e.message : ''), 'err');
    }
  } finally {
    S.camera.loading = false;
    el.camToggle.disabled = false;
  }
}

function stopCamera() {
  S.camera.on = false;
  document.body.classList.remove('listening');
  el.watchPanel.classList.add('cam-off');
  el.camCall.classList.add('on');
  el.stageWrap.classList.remove('live');
  if (S.camera.stream) {
    S.camera.stream.getTracks().forEach((tr) => tr.stop());
    S.camera.stream = null;
  }
  el.video.srcObject = null;
  ctx.clearRect(0, 0, el.overlay.width, el.overlay.height);
  el.stageEmpty.style.display = '';
  el.camToggle.textContent = t('cam.start');
  setStatus('off', t('cam.start'));
  el.detectLabel.textContent = t('rec.waiting');
  el.detectLabel.classList.add('dim');
  el.detectSub.textContent = '';
  setRing(0);
  S.recognizer.reset();
}

el.camToggle.addEventListener('click', () => (S.camera.on ? stopCamera() : startCamera()));

let sending = false;
let lastFrameAt = 0;
let fpsAcc = [];

async function loop() {
  if (!S.camera.on) return;
  const now = performance.now();
  // ~24 kadr/sek — telefon batareyasini tejaydi
  if (!sending && now - lastFrameAt > 40 && el.video.readyState >= 2) {
    sending = true;
    lastFrameAt = now;
    try {
      if (isUzsl() && S.uzsl && S.uzsl.ready && !S.training && !S.series) {
        await S.uzsl.send(el.video);
      } else {
        await S.hands.send({ image: el.video });
      }
    } catch (e) {
      /* kadr tashlab ketilishi mumkin */
    }
    sending = false;
    fpsAcc.push(performance.now() - now);
    if (fpsAcc.length > 20) fpsAcc.shift();
  }
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------
   HAR BIR KADR
   ------------------------------------------------------------ */

function onResults(res) {
  if (!S.camera.on) return;

  const hands = [];
  if (res.multiHandLandmarks && res.multiHandLandmarks.length) {
    res.multiHandLandmarks.forEach((lm, i) => {
      const hd = res.multiHandedness && res.multiHandedness[i];
      hands.push({ landmarks: lm, label: hd ? hd.label : 'Right', score: hd ? hd.score : 1 });
    });
  }
  S.lastHands = hands;
  draw(hands);

  if (fpsAcc.length > 4) {
    const avg = fpsAcc.reduce((a, b) => a + b, 0) / fpsAcc.length;
    const fps = Math.round(1000 / Math.max(avg, 1));
    S.fps = fps;
    el.fpsLabel.textContent = fps + ' fps · ' + hands.length + ' ' + t('cam.hands');
    maybeAutoReduce(fps);
  }

  const now = performance.now();
  if (hands.length) S.lastHandSeen = now;

  /* --- o'rgatish rejimi kadrni o'zi oladi ---
     O'rgatish davom etayotganda tanish butunlay o'chadi: aks holda
     ikki yozuv orasidagi sanoq paytida tanilgan ishoralar matn
     maydoniga yozilib ketadi. */
  if (S.training) {
    if (S.training.phase === 'capture') handleTrainingFrame(hands, now);
    return;
  }

  /* --- avtomatik bo'sh joy (harflab yozishda) --- */
  if (
    (S.mode === 'alpha' || S.mode === 'all') &&
    S.text &&
    !/\s$/.test(S.text) &&
    now - S.lastHandSeen > S.settings.autoSpaceMs
  ) {
    addSpace();
  }

  if (S.recognizer.isEmpty) {
    el.detectLabel.textContent = t('rec.emptyShort');
    el.detectLabel.classList.add('dim');
    return;
  }

  const r = S.recognizer.push(hands, now);
  updateDetect(r);

  if (r.state === 'emit' && r.gesture) {
    onGestureEmitted(r.gesture);
  }
}

const RING_LEN = 201; // 2*PI*32

/** Halqani to'ldirish: 0..1. Bu bezak emas — foydalanuvchiga
    ishorani yana qancha ushlab turish kerakligini ko'rsatadi. */
function setRing(p, full) {
  el.ringBar.style.strokeDashoffset = String(RING_LEN * (1 - Math.max(0, Math.min(1, p))));
  el.confRing.classList.toggle('full', !!full);
}

function updateDetect(r) {
  const lab = el.detectLabel;
  const sub = el.detectSub;
  const dim = (on) => lab.classList.toggle('dim', on);

  switch (r.state) {
    case 'nohand':
      lab.textContent = t('cam.noHand');
      dim(true);
      sub.textContent = '';
      el.ringIcon.textContent = '\u{1F440}';
      setRing(0);
      break;
    case 'moving':
      lab.textContent = t('rec.moving');
      dim(true);
      sub.textContent = '';
      el.ringIcon.textContent = '\u{1F4AB}';
      setRing(0);
      break;
    case 'unknown':
      lab.textContent = t('rec.unknown');
      dim(true);
      sub.textContent = '';
      el.ringIcon.textContent = '\u{1F590}\uFE0F';
      setRing(0);
      break;
    case 'candidate':
      lab.textContent = r.gesture.text;
      dim(false);
      sub.textContent = t('rec.holding');
      el.ringIcon.textContent = '\u270B';
      setRing(r.progress || 0);
      break;
    case 'cooldown':
      lab.textContent = r.gesture.text;
      dim(false);
      sub.textContent = '';
      setRing(1, true);
      break;
    case 'emit':
      lab.textContent = r.gesture.text;
      dim(false);
      sub.textContent = t('rec.accepted');
      el.ringIcon.textContent = '\u2713';
      setRing(1, true);
      break;
    default:
      lab.textContent = t('rec.waiting');
      dim(true);
      sub.textContent = '';
      setRing(0);
  }
}

function onGestureEmitted(g) {
  if (g.letterId) {
    const row = ALPHABET.find((l) => l.id === g.letterId);
    const ch = row ? (S.settings.script === 'old' ? row.old : row.neu) : '';
    appendLetter(ch);
    if (S.settings.autoSpeak) speak(ch);
  } else {
    appendPhrase(g.text);
    if (S.settings.speakOnDetect) speak(g.text);
  }
  if (navigator.vibrate) {
    try {
      navigator.vibrate(30);
    } catch (e) {
      /* e'tiborsiz */
    }
  }
  if (S.settings.effects !== 'off') {
    el.stageWrap.classList.remove('hit');
    void el.stageWrap.offsetWidth; // animatsiyani qayta ishga tushirish
    el.stageWrap.classList.add('hit');
    setTimeout(() => el.stageWrap.classList.remove('hit'), 600);
  }
}

/* ------------------------------------------------------------
   CHIZISH
   ------------------------------------------------------------ */

function draw(hands) {
  const w = el.overlay.width;
  const h = el.overlay.height;
  ctx.clearRect(0, 0, w, h);
  if (!hands.length) return;

  const contrast = S.settings.contrast;
  const fx = S.settings.effects !== 'off' && !contrast;
  const unit = w / 400;

  hands.forEach((hand, hi) => {
    const lm = hand.landmarks;

    /* Har bir qo'l o'z rangida: birinchisi kahrabo, ikkinchisi jade.
       Ikki qo'lli ishorada qaysi qo'l qayerda ekani darhol ko'rinadi. */
    const c1 = contrast ? '#ffffff' : hi === 0 ? '#ffb454' : '#5fd6a4';
    const c2 = contrast ? '#ffffff' : hi === 0 ? '#ff8a3d' : '#3fb98a';

    const grad = ctx.createLinearGradient(
      lm[0].x * w,
      lm[0].y * h,
      lm[12].x * w,
      lm[12].y * h
    );
    grad.addColorStop(0, c2);
    grad.addColorStop(1, c1);

    if (fx) {
      ctx.shadowColor = c1;
      ctx.shadowBlur = 14 * unit;
    }
    ctx.lineWidth = 3.2 * unit;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = grad;
    ctx.beginPath();
    for (const [a, b] of CONNECTIONS) {
      ctx.moveTo(lm[a].x * w, lm[a].y * h);
      ctx.lineTo(lm[b].x * w, lm[b].y * h);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    /* bo'g'imlar */
    for (let i = 0; i < lm.length; i++) {
      const tip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
      const r = (tip ? 5.2 : i === 0 ? 6 : 3.2) * unit;
      if (fx && tip) {
        ctx.fillStyle = c1 + '33';
        ctx.beginPath();
        ctx.arc(lm[i].x * w, lm[i].y * h, r * 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = tip ? c1 : contrast ? '#ffffff' : '#f3eefb';
      ctx.beginPath();
      ctx.arc(lm[i].x * w, lm[i].y * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/* ------------------------------------------------------------
   ISHORALARNI YUKLASH / SAQLASH
   ------------------------------------------------------------ */

async function loadGestures() {
  const raw = await store.listGestures(S.profileId);
  S.gestures = raw.map((g) => ({
    ...g,
    samples: (g.samples || []).map(unpackVec),
    seqs: (g.seqs || []).map(unpackVec),
  }));
  refreshRecognizer();
}

/** Tanib oluvchiga joriy rejimga mos ishoralarni beradi */
function refreshRecognizer() {
  let list = S.gestures;
  if (S.mode === 'vocab') list = list.filter((g) => !g.letterId);
  else if (S.mode === 'alpha') list = list.filter((g) => !!g.letterId);
  S.recognizer.setGestures(list);
  S.recognizer.setBuiltin(S.builtin);
  // harflab yozish rejimida bazaviy ishoralar xalaqit bermasin
  S.builtin.enabled = S.settings.useBuiltin !== false && S.mode !== 'alpha';
  S.recognizer.setOptions({
    threshold: S.settings.threshold,
    seqThreshold: S.settings.seqThreshold,
    confirmFrames: S.settings.confirmFrames,
    cooldownMs: S.settings.cooldownMs,
    mirrorSingle: S.settings.mirrorSingle,
  });
  el.emptyHint.textContent = S.recognizer.isEmpty ? t('rec.empty') : '';
}

function gestureFor(key) {
  return S.gestures.find((g) => g.phraseId === key || g.letterId === key) || null;
}

/* ------------------------------------------------------------
   LUG'AT RO'YXATI
   ------------------------------------------------------------ */

function customCats() {
  if (!S.customPhrases.length) return [];
  return [
    {
      id: 'custom',
      title: "Qo'shilgan iboralar",
      icon: '\u2795',
      items: S.customPhrases,
    },
  ];
}

function renderVocab() {
  const cats = [...CATEGORIES, ...customCats()];
  const total = cats.reduce((n, c) => n + c.items.length, 0);
  let done = 0;

  const html = cats
    .map((c) => {
      const rows = c.items
        .map((it) => {
          const g = gestureFor(it.id);
          if (g) done++;
          const n = g ? (g.kind === 'static' ? g.samples.length : g.seqs.length) : 0;
          return `<div class="item${c.urgent ? ' urgent' : ''}">
            <span class="ico" aria-hidden="true">${it.icon || '•'}</span>
            <span class="txt"><b>${esc(it.text)}</b>${
              g ? `<small>${n} ${esc(t('vocab.samples'))} · ${g.kind === 'static' ? '◻' : '➜'}</small>` : ''
            }</span>
            <span class="state${g ? ' on' : ''}">${esc(g ? t('vocab.trained') : t('vocab.untrained'))}</span>
            <span class="acts">
              <button class="btn btn-sm" data-rec="${esc(it.id)}">${esc(g ? t('vocab.rerecord') : t('vocab.record'))}</button>
              ${g ? `<button class="btn btn-sm btn-danger" data-del="${esc(g.id)}">✕</button>` : ''}
            </span>
          </div>`;
        })
        .join('');
      const trained = c.items.filter((it) => gestureFor(it.id)).length;
      return `<div class="cat">
        <div class="cat-head"><span aria-hidden="true">${c.icon}</span>
          <span>${esc(c.title)}</span>
          <span class="count">${trained}/${c.items.length}</span>
        </div>
        <div class="items">${rows}</div>
      </div>`;
    })
    .join('');

  el.vocabList.innerHTML = seriesPanelHtml() + html;
  bindSeriesPanel();
  el.vocabProgress.textContent = t('vocab.progress', { done, total });
  if (el.vocabFill) {
    el.vocabFill.style.width = total ? Math.round((done / total) * 100) + '%' : '0';
  }

  el.vocabList.querySelectorAll('[data-rec]').forEach((b) =>
    b.addEventListener('click', () => startTraining({ phraseId: b.dataset.rec }))
  );
  el.vocabList.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (await confirmAsk(t('vocab.removeAsk'))) {
        await store.removeGesture(b.dataset.del);
        await loadGestures();
        renderAll();
        toast(t('common.ok'), 'ok');
      }
    })
  );
}

el.btnAddPhrase.addEventListener('click', () => {
  const v = el.newPhrase.value.trim();
  if (!v) return;
  const id = 'c_' + Date.now().toString(36);
  S.customPhrases.push({ id, text: v, icon: '\u{1F5E3}\uFE0F' });
  saveCustom();
  el.newPhrase.value = '';
  renderVocab();
  renderQuick();
});
el.newPhrase.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') el.btnAddPhrase.click();
});

/* ---------- bazaviy ishoralar ---------- */

function loadBuiltinMap() {
  const saved = store.getSetting('builtinMap_' + S.profileId, null);
  S.builtinMap = saved && typeof saved === 'object' ? { ...defaultMap(), ...saved } : defaultMap();
  S.builtin.setMap(S.builtinMap);
  S.builtin.enabled = S.settings.useBuiltin !== false;
  S.recognizer.setBuiltin(S.builtin);
}

function saveBuiltinMap() {
  store.setSetting('builtinMap_' + S.profileId, S.builtinMap);
  S.builtin.setMap(S.builtinMap);
  refreshRecognizer();
}

function renderBase() {
  // Yoqilganlar oldinda: ro'yxat uzun, foydalanuvchi avval ishlayotganini ko'rsin
  const sorted = [...BUILTINS].sort((a, b) => {
    const ao = (S.builtinMap[a.id] || a).enabled !== false && (S.builtinMap[a.id] ? S.builtinMap[a.id].enabled !== false : a.on !== false);
    const bo = (S.builtinMap[b.id] || b).enabled !== false && (S.builtinMap[b.id] ? S.builtinMap[b.id].enabled !== false : b.on !== false);
    return (bo ? 1 : 0) - (ao ? 1 : 0);
  });
  const onCount = BUILTINS.filter((b) =>
    S.builtinMap[b.id] ? S.builtinMap[b.id].enabled !== false : b.on !== false
  ).length;
  const rows = sorted.map((b) => {
    const cur = S.builtinMap[b.id] || { text: b.text, enabled: b.on !== false };
    const tags = [];
    if (b.pair) tags.push(t('base.twoHands'));
    if (b.dynamic) tags.push(t('base.dynamic'));
    const steps = (b.steps || [])
      .map((x) => `<li>${esc(x)}</li>`)
      .join('');
    return `<div class="bsign${cur.enabled === false ? ' off' : ''}">
      <div class="bsign-show">
        ${
          b.icon
            ? `<div class="bsign-emoji" aria-hidden="true">${b.icon}</div>
               <div class="bsign-skel">${HAND_ICONS[b.id] || ''}</div>`
            : `<div class="bsign-skel big">${HAND_ICONS[b.id] || ''}</div>`
        }
        <div class="bsign-cap">${esc(t('base.asCamera'))}</div>
      </div>
      <div class="bsign-body">
        <h4>${esc(b.name)}${
          tags.length ? ` <span class="bsign-tag">${esc(tags.join(' \u00b7 '))}</span>` : ''
        }</h4>
        <ol class="bsign-steps">${steps}</ol>
        <label class="field" style="margin:10px 0 0">
          <span class="lbl">${esc(t('base.meaning'))}</span>
          <input type="text" data-bid="${esc(b.id)}" value="${esc(cur.text)}"
                 placeholder="${esc(t('base.meaningPh'))}" />
        </label>
        <label class="switch">
          <input type="checkbox" data-bon="${esc(b.id)}" ${cur.enabled !== false ? 'checked' : ''} />
          <span>${esc(t('base.on'))}</span>
        </label>
      </div>
    </div>`;
  }).join('');

  el.baseList.innerHTML = `
    <label class="switch" style="margin-bottom:6px">
      <input type="checkbox" id="useBuiltin" ${S.settings.useBuiltin !== false ? 'checked' : ''} />
      <span>${esc(t('base.useBuiltin'))}</span>
    </label>
    <p class="hint" style="margin:0 0 6px">${esc(t('base.useBuiltinHint'))}</p>
    <p class="notice" style="margin-bottom:16px">${esc(
      t('base.count', { on: onCount, total: BUILTINS.length })
    )}</p>
    <div class="bsign-list">${rows}</div>
    <button class="btn btn-sm" id="baseReset" style="margin-top:16px">${esc(t('base.reset'))}</button>`;

  $('useBuiltin').addEventListener('change', (e) => {
    S.settings.useBuiltin = store.setSetting('useBuiltin', e.target.checked);
    S.builtin.enabled = e.target.checked;
    refreshRecognizer();
  });
  el.baseList.querySelectorAll('[data-bid]').forEach((inp) =>
    inp.addEventListener('change', () => {
      const id = inp.dataset.bid;
      S.builtinMap[id] = { ...(S.builtinMap[id] || {}), text: inp.value.trim() || null };
      saveBuiltinMap();
      toast(t('base.saved'), 'ok');
    })
  );
  el.baseList.querySelectorAll('[data-bon]').forEach((cb) =>
    cb.addEventListener('change', () => {
      const id = cb.dataset.bon;
      S.builtinMap[id] = { ...(S.builtinMap[id] || {}), enabled: cb.checked };
      saveBuiltinMap();
    })
  );
  $('baseReset').addEventListener('click', async () => {
    if (await confirmAsk(t('base.reset') + '?')) {
      S.builtinMap = defaultMap();
      saveBuiltinMap();
      renderBase();
    }
  });
}

function saveCustom() {
  store.setSetting('customPhrases_' + S.profileId, S.customPhrases);
}
function loadCustom() {
  S.customPhrases = store.getSetting('customPhrases_' + S.profileId, []) || [];
}

/* ------------------------------------------------------------
   TEZKOR PANEL
   ------------------------------------------------------------ */

function renderQuick() {
  const cats = [...CATEGORIES, ...customCats()];
  el.quickGrid.innerHTML = cats
    .flatMap((c) =>
      c.items.map(
        (it) =>
          `<button class="quick-btn${c.urgent ? ' urgent' : ''}" data-say="${esc(it.text)}">
             <span class="ico" aria-hidden="true">${it.icon || '•'}</span>
             <span>${esc(it.text)}</span>
           </button>`
      )
    )
    .join('');
  el.quickGrid.querySelectorAll('[data-say]').forEach((b) =>
    b.addEventListener('click', () => {
      appendPhrase(b.dataset.say);
      speak(b.dataset.say);
      b.classList.remove('sent');
      void b.offsetWidth;
      b.classList.add('sent');
      setTimeout(() => b.classList.remove('sent'), 600);
    })
  );
}

/* ------------------------------------------------------------
   ALIFBO
   ------------------------------------------------------------ */

function renderAlpha() {
  el.scriptSelect.value = S.settings.script;
  el.alphaGrid.innerHTML = ALPHABET.map((l) => {
    const g = gestureFor(l.id);
    const main = S.settings.script === 'old' ? l.old : l.neu;
    const alt = S.settings.script === 'old' ? l.neu : l.old;
    return `<button class="alpha-cell${g ? ' trained' : ''}" data-letter="${l.id}" title="${esc(
      g ? t('vocab.rerecord') : t('vocab.record')
    )}">
      <span class="ch">${esc(main)}</span>
      ${alt !== main ? `<span class="alt">${esc(alt)}</span>` : ''}
    </button>`;
  }).join('');
  el.alphaGrid.querySelectorAll('[data-letter]').forEach((b) =>
    b.addEventListener('click', () => startTraining({ letterId: b.dataset.letter }))
  );
}

el.scriptSelect.addEventListener('change', () => {
  S.settings.script = store.setSetting('script', el.scriptSelect.value);
  renderAlpha();
});

/* ------------------------------------------------------------
   UzSL REJIMI (50 ta imo-ishora)
   Alohida model, alohida kuzatuv quvuri. Faqat so'ralganda yuklanadi.
   ------------------------------------------------------------ */

/** To'liq gavdani kuzatadigan rejimlar: 50 ta ishora va katta lug'at */
const isUzsl = () => S.mode === 'uzsl' || S.mode === 'lugat';

async function ensureUzsl() {
  if (!S.uzsl) {
    S.uzsl = new UzslEngine();
    S.uzsl.onProgress = (p) => setRing(p, p >= 1);
    S.uzsl.onFrame = (res) => drawHolistic(res);
    S.uzsl.onResult = (top, err) => {
      const pick = $('uzslPick');
      pick.innerHTML = '';
      if (err || !top) {
        el.detectLabel.textContent = t('rec.unknown');
        el.detectLabel.classList.add('dim');
        return;
      }
      const say = (label) => {
        const text = prettyLabel(label);
        el.detectLabel.textContent = text;
        el.detectLabel.classList.remove('dim');
        appendPhrase(text);
        if (S.settings.speakOnDetect) speak(text);
      };
      if (top.sure) {
        say(top[0].label);
        el.detectSub.textContent = S.mode === 'uzsl' ? Math.round(top[0].conf * 100) + '%' : '';
        if (S.settings.effects !== 'off') {
          el.stageWrap.classList.remove('hit');
          void el.stageWrap.offsetWidth;
          el.stageWrap.classList.add('hit');
          setTimeout(() => el.stageWrap.classList.remove('hit'), 600);
        }
        return;
      }
      // Ishonch past: noto'g'ri so'z aytgandan ko'ra odamning o'zi tanlagani yaxshi
      el.detectLabel.textContent = t('uzsl.which');
      el.detectSub.textContent = '';
      for (const c of top) {
        const b = document.createElement('button');
        b.className = 'btn';
        b.textContent = prettyLabel(c.label);
        b.addEventListener('click', () => {
          pick.innerHTML = '';
          say(c.label);
        });
        pick.appendChild(b);
      }
    };
  }
  S.uzsl.big = S.mode === 'lugat';
  S.uzsl.reset();
  if (S.uzsl.ready && (S.mode !== 'lugat' || S.uzsl.bigSession)) return true;

  const parts = {
    labels: t('uzsl.partLabels'),
    runtime: t('uzsl.partRuntime'),
    model: t('uzsl.partModel'),
    holistic: t('uzsl.partHolistic'),
  };
  try {
    el.detectLabel.classList.add('dim');
    const st = (k) => {
      el.detectLabel.textContent = t('uzsl.loading', { part: parts[k] || k });
    };
    await S.uzsl.load(st);
    if (S.mode === 'lugat') await S.uzsl.loadBig(st);
    S.uzsl.big = S.mode === 'lugat';
    el.detectLabel.textContent = t('uzsl.ready');
    el.emptyHint.textContent = t('uzsl.note');
    toast(t('uzsl.ready'), 'ok');
    return true;
  } catch (e) {
    toast(t('uzsl.failed') + ' ' + (e && e.message ? e.message : ''), 'err');
    applyMode('vocab');
    return false;
  }
}

/** Rejimni qo'llaydi va ikkala tanlagichni (tugmalar, ro'yxat) moslaydi */
function applyMode(mode) {
  S.mode = mode;
  store.setSetting('mode', mode);
  if (S.uzsl) {
    S.uzsl.big = mode === 'lugat';
    S.uzsl.reset();
  }
  $('uzslPick').innerHTML = '';
  el.modeSelect.value = mode;
  document.querySelectorAll('[data-mode]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.mode === (isUzsl() ? mode : 'vocab')))
  );
  refreshRecognizer();
}

async function setMode(mode) {
  if (mode === S.mode) return true;
  if ((mode === 'uzsl' || mode === 'lugat') && !isUzsl() && !(S.uzsl && S.uzsl.ready) && !(await confirmAsk(t('uzsl.ask')))) {
    applyMode(S.mode);
    return false;
  }
  applyMode(mode);
  if (isUzsl()) {
    el.emptyHint.textContent = t('uzsl.note');
    if (S.camera.on) await ensureUzsl();
  }
  return true;
}

/* ------------------------------------------------------------
   UzSL ISHORALARI — 50 ta video
   Video bosilganda yuklanadi. Fayl to'liq (blob) olinadi: shunda Service
   Worker uni keshlaydi va ko'rilgan ishora internetsiz ham ochiladi.
   ------------------------------------------------------------ */

function renderUzslSigns() {
  const box = $('uzslList');
  if (box.childElementCount) return;
  box.innerHTML = UZSL_SIGNS.map((id, i) => {
    const pos = `${((i % 10) * 100) / 9}% ${Math.floor(i / 10) * 25}%`;
    return `<button class="usign" data-sign="${esc(id)}">
      <span class="usign-pic" style="background-position:${pos}"></span>
      <span class="usign-name">${esc(prettyLabel(id))}</span>
    </button>`;
  }).join('');
  box.querySelectorAll('.usign').forEach((b) => b.addEventListener('click', () => playSign(b)));
}

async function playSign(btn) {
  const pic = btn.querySelector('.usign-pic');
  let v = pic.querySelector('video');
  if (v) {
    if (v.paused) v.play();
    else v.pause();
    btn.classList.toggle('playing', !v.paused);
    return;
  }
  if (btn.classList.contains('wait')) return;
  btn.classList.add('wait');
  try {
    const r = await fetch(signVideo(btn.dataset.sign));
    if (!r.ok) throw new Error(r.status);
    // bir vaqtda bitta video: telefon xotirasi tejaladi
    document.querySelectorAll('.usign video').forEach((o) => {
      URL.revokeObjectURL(o.src);
      o.closest('.usign').classList.remove('playing');
      o.remove();
    });
    v = document.createElement('video');
    v.muted = v.loop = v.playsInline = true;
    v.src = URL.createObjectURL(await r.blob());
    v.defaultPlaybackRate = v.playbackRate = 0.5; // asli ~1 soniya, o'rganish uchun sekinroq
    pic.appendChild(v);
    await v.play();
    btn.classList.add('playing');
  } catch (e) {
    toast(t('uzsl.videoFail'), 'err');
  }
  btn.classList.remove('wait');
}

/* ------------------------------------------------------------
   KATTA LUG'AT — imo-ishora.uz, 1557 ta video
   ------------------------------------------------------------ */
const LUGAT_STEP = 60;
let lugatShown = LUGAT_STEP;

function lugatVideo(w) {
  const v = document.createElement('video');
  v.className = 'lugat-video';
  v.controls = v.muted = v.loop = v.playsInline = v.autoplay = true;
  v.addEventListener('error', () => {
    const p = document.createElement('p');
    p.className = 'notice';
    p.textContent = t('lugat.videoFail');
    v.replaceWith(p);
  });
  v.src = w.url;
  return v;
}

async function renderLugat() {
  const box = $('lugatList');
  const sel = $('lugatGroup');
  let all;
  try {
    all = await loadLugat();
  } catch (e) {
    box.innerHTML = `<p class="notice">${esc(t('lugat.listFail'))}</p>`;
    return;
  }
  if (!sel.options.length) {
    sel.innerHTML =
      `<option value="">${esc(t('lugat.all'))} (${all.length})</option>` +
      ORDER.map((g) => `<option value="${g}">${esc(GROUPS[g][1])} (${all.filter((w) => w.g === g).length})</option>`).join('');
  }
  const found = searchWords(all, $('lugatFind').value, sel.value);
  box.innerHTML = found.length
    ? found
        .slice(0, lugatShown)
        .map(
          (w) => `<div class="lugat-item">
            <button class="lugat-word" data-w="${w.i}" aria-expanded="false">
              <b>${esc(w.word)}</b><small>${esc(GROUPS[w.g][1])}</small>
            </button></div>`
        )
        .join('')
    : `<p class="notice">${esc(t('lugat.none'))}</p>`;
  $('lugatMore').hidden = found.length <= lugatShown;
  box.querySelectorAll('.lugat-word').forEach((b) =>
    b.addEventListener('click', () => openWord(b, all.find((w) => w.i === +b.dataset.w)))
  );
}

function openWord(btn, w) {
  const wasOpen = btn.getAttribute('aria-expanded') === 'true';
  $('lugatList').querySelectorAll('.lugat-open').forEach((d) => d.remove());
  $('lugatList').querySelectorAll('.lugat-word').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  if (wasOpen) return;
  btn.setAttribute('aria-expanded', 'true');
  const d = document.createElement('div');
  d.className = 'lugat-open';
  d.appendChild(lugatVideo(w));
  const row = document.createElement('div');
  row.className = 'row';
  const add = (label, cls, fn) => {
    const b = document.createElement('button');
    b.className = 'btn ' + cls;
    b.textContent = label;
    b.addEventListener('click', fn);
    row.appendChild(b);
  };
  add(t('lugat.teach'), 'btn-primary', () => trainWord(w));
  add(t('lugat.say'), '', () => {
    appendPhrase(w.word);
    speak(w.word);
    toast(t('lugat.added', { word: w.word }), 'ok');
  });
  d.appendChild(row);
  btn.parentElement.appendChild(d);
}

/** Lug'atdagi so'zni shaxsiy ro'yxatga qo'shib, o'rgatish oynasini ochadi */
function trainWord(w) {
  let p = S.customPhrases.find((x) => x.text === w.word);
  if (!p) {
    p = { id: 'd_' + w.i, text: w.word, icon: '\u{1F91F}' };
    S.customPhrases.push(p);
    saveCustom();
    renderQuick();
  }
  applyMode('vocab'); // o'rgatilgan ishora shu rejimda taniladi
  startTraining({ phraseId: p.id }, 'dynamic');
  if (!S.camera.on) startCamera();
  window.scrollTo(0, 0);
}

$('lugatTry').addEventListener('click', async () => {
  if (!(await setMode('lugat'))) return;
  switchScreen('say');
  window.scrollTo(0, 0);
  startCamera();
});
$('lugatFind').addEventListener('input', () => {
  lugatShown = LUGAT_STEP;
  renderLugat();
});
$('lugatGroup').addEventListener('change', () => {
  lugatShown = LUGAT_STEP;
  renderLugat();
});
$('lugatMore').addEventListener('click', () => {
  lugatShown += LUGAT_STEP;
  renderLugat();
});

$('uzslTry').addEventListener('click', async () => {
  if (!(await setMode('uzsl'))) return;
  switchScreen('say');
  window.scrollTo(0, 0);
  startCamera();
});

/** Holistic natijasini chizish: qo'llar yorqin, yuz nuqtalari xira */
function drawHolistic(res) {
  const w = el.overlay.width;
  const h = el.overlay.height;
  ctx.clearRect(0, 0, w, h);
  const unit = w / 400;
  const fx = S.settings.effects !== 'off' && !S.settings.contrast;

  if (res.faceLandmarks) {
    ctx.fillStyle = 'rgba(243,238,251,0.22)';
    for (const l of res.faceLandmarks) {
      ctx.beginPath();
      ctx.arc(l.x * w, l.y * h, 0.9 * unit, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const drawHand = (lms, color) => {
    if (!lms) return;
    if (fx) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12 * unit;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 3 * unit;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [a, b] of CONNECTIONS) {
      if (!lms[a] || !lms[b]) continue;
      ctx.moveTo(lms[a].x * w, lms[a].y * h);
      ctx.lineTo(lms[b].x * w, lms[b].y * h);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    for (const l of lms) {
      ctx.beginPath();
      ctx.arc(l.x * w, l.y * h, 3 * unit, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawHand(res.rightHandLandmarks, S.settings.contrast ? '#ffffff' : '#ffb454');
  drawHand(res.leftHandLandmarks, S.settings.contrast ? '#ffd400' : '#5fd6a4');
}

/* ------------------------------------------------------------
   EKRAN KLAVIATURASI
   ------------------------------------------------------------ */

function renderKeyboard() {
  if (!S.keyboard) {
    S.keyboard = new Keyboard({
      getText: () => S.text,
      setText: (v) => {
        S.text = v;
        renderText();
      },
      onSpeak: () => speak(S.text.trim()),
      getScript: () => S.settings.script,
      t,
    });
  }
  S.keyboard.render(el.kbBody);
}

/* ------------------------------------------------------------
   O'RGATISH USTASI
   ------------------------------------------------------------ */

function targetLabel(target) {
  if (target.letterId) {
    const l = ALPHABET.find((x) => x.id === target.letterId);
    return l ? (S.settings.script === 'old' ? l.old : l.neu) : target.letterId;
  }
  if (target.phraseId) {
    const p = [...allPhrases(), ...S.customPhrases].find((x) => x.id === target.phraseId);
    return p ? p.text : target.phraseId;
  }
  return target.text || '';
}

function startTraining(target, kind = 'static') {
  S.training = {
    target,
    kind,
    phase: 'setup',
    collector: null,
    repIndex: 0,
    conflict: null,
  };
  if (S.screen !== 'setup') switchScreen('setup');
  switchTab('vocab');
  syncTrainPanel();
  renderTrain();
}

/* ============ KETMA-KET O'RGATISH ============
   Ro'yxat bo'ylab o'zi yuradi: iborani ko'rsat -> sanoq -> yozib ol
   -> saqla -> keyingisi. Har bir ishora uchun alohida tugma bosish
   shart emas, shuning uchun 45 ta iborani o'rgatish ~25 daqiqa
   o'rniga ~8 daqiqa oladi. */

function seriesTargets(catId, onlyEmpty) {
  const cats = [...CATEGORIES, ...customCats()];
  const picked = catId === 'all' ? cats : cats.filter((c) => c.id === catId);
  const out = [];
  for (const c of picked) {
    for (const it of c.items) {
      if (onlyEmpty && gestureFor(it.id)) continue;
      out.push({ phraseId: it.id });
    }
  }
  return out;
}

function startSeries(catId, onlyEmpty) {
  const queue = seriesTargets(catId, onlyEmpty);
  if (!queue.length) {
    toast(t('train.seriesNothing'), 'err');
    return;
  }
  if (!S.camera.on) {
    toast(t('train.needCam'), 'err');
    return;
  }
  S.series = { queue, index: 0, saved: 0, kind: 'static' };
  nextInSeries();
}

function nextInSeries() {
  const se = S.series;
  if (!se) return;
  if (se.index >= se.queue.length) {
    const n = se.saved;
    S.series = null;
    S.training = null;
    renderAll();
    toast(t('train.seriesDone', { n }), 'ok');
    return;
  }
  S.training = {
    target: se.queue[se.index],
    kind: se.kind,
    phase: 'setup',
    collector: null,
    repIndex: 0,
    conflict: null,
    series: true,
  };
  beginCapture();
}

function stopSeries() {
  const n = S.series ? S.series.saved : 0;
  S.series = null;
  S.training = null;
  renderAll();
  toast(t('train.seriesDone', { n }), 'ok');
}

function skipInSeries() {
  if (!S.series) return;
  S.series.index++;
  nextInSeries();
}

/** Yozib olishdan oldingi sanoq halqasi */
function countRingHtml() {
  return `<div class="count-ring" id="countRing">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle class="track" cx="64" cy="64" r="56"></circle>
        <circle class="bar" id="countBar" cx="64" cy="64" r="56"></circle>
      </svg>
      <span class="count-num" id="trCount"></span>
    </div>`;
}

const COUNT_LEN = 352; // 2*PI*56

function setCountRing(p, go) {
  const bar = $('countBar');
  const ring = $('countRing');
  if (bar) bar.style.strokeDashoffset = String(COUNT_LEN * (1 - Math.max(0, Math.min(1, p))));
  if (ring) ring.classList.toggle('go', !!go);
}

function setSteps(n) {
  [...el.trainSteps.children].forEach((d, i) => d.classList.toggle('on', i === n));
}

function seriesPanelHtml() {
  const cats = [...CATEGORIES, ...customCats()];
  const opts = [`<option value="all">${esc(t('common.all'))}</option>`]
    .concat(cats.map((c) => `<option value="${esc(c.id)}">${esc(c.icon)} ${esc(c.title)}</option>`))
    .join('');
  return `<div class="notice" style="margin-bottom:18px">
    <h3 style="margin-bottom:4px">${esc(t('train.seriesTitle'))}</h3>
    <p class="hint">${esc(t('train.seriesIntro'))}</p>
    <label class="field" style="margin-top:10px">
      <span class="lbl">${esc(t('train.seriesPick'))}</span>
      <select id="seriesCat">${opts}</select>
    </label>
    <label class="switch"><input type="checkbox" id="seriesEmpty" checked />
      <span>${esc(t('train.seriesOnlyEmpty'))}</span></label>
    <button class="btn btn-primary btn-block" id="seriesStart" style="margin-top:10px">${esc(
      t('train.seriesStart')
    )}</button>
  </div>`;
}

function bindSeriesPanel() {
  const b = $('seriesStart');
  if (!b) return;
  b.addEventListener('click', () => startSeries($('seriesCat').value, $('seriesEmpty').checked));
}

function renderTrain() {
  syncTrainPanel();
  const tr = S.training;
  if (!tr) {
    // O'rgatish faol emas — ro'yxatga qaytamiz
    setSteps(0);
    el.trainBody.innerHTML = '';
    renderVocab();
    return;
  }

  const name = targetLabel(tr.target);

  if (tr.phase === 'setup') {
    setSteps(0);
    el.trainBody.innerHTML = `
      <p class="notice"><b>${esc(name)}</b></p>
      <div id="trVideo"></div>
      <label class="field"><span class="lbl">${esc(t('train.kind'))}</span>
        <select id="trKind">
          <option value="static">${esc(t('train.kindStatic'))}</option>
          <option value="dynamic">${esc(t('train.kindDynamic'))}</option>
        </select>
      </label>
      <p class="hint" style="margin-bottom:10px">• ${esc(t('train.tip1'))}<br>• ${esc(t('train.tip2'))}<br>• ${esc(t('train.tip3'))}</p>
      <p class="notice" style="margin-bottom:14px">${esc(t('dict.use'))}
        <a href="https://imo-ishora.uz/search" target="_blank" rel="noopener"
           style="color:var(--amber);display:inline-block;margin-top:6px">${esc(t('dict.openSearch'))} ↗</a></p>
      <div class="row">
        <button class="btn btn-primary" id="trStart">${esc(t('train.startRec'))}</button>
        <button class="btn btn-ghost" id="trCancel">${esc(t('train.cancel'))}</button>
      </div>`;
    const box = $('trVideo');
    loadLugat()
      .then((all) => {
        const w = findWord(all, name);
        if (w) box.appendChild(lugatVideo(w));
      })
      .catch(() => {});
    $('trKind').value = tr.kind;
    $('trKind').addEventListener('change', (e) => (tr.kind = e.target.value));
    $('trCancel').addEventListener('click', () => {
      S.training = null;
      renderTrain();
    });
    $('trStart').addEventListener('click', () => {
      if (!S.camera.on) {
        toast(t('train.needCam'), 'err');
        return;
      }
      beginCapture();
    });
    return;
  }

  if (tr.phase === 'countdown' || tr.phase === 'capture') {
    setSteps(1);
    const reps = tr.kind === 'dynamic' ? ` (${tr.repIndex + 1}/3)` : '';
    const se = S.series;
    if (se) {
      const nx = se.queue[se.index + 1];
      const nxName = nx ? targetLabel(nx) : '\u2014';
      el.trainBody.innerHTML = `
        <div class="series-head">
          <span class="big">${esc(name)}</span>
          <span class="of">${esc(t('train.seriesOf', { i: se.index + 1, n: se.queue.length }))}</span>
        </div>
        ${countRingHtml()}
        <div class="capture-bar"><i id="trBar"></i></div>
        <p class="hint" id="trMsg"></p>
        <div class="row">
          <button class="btn" id="trSkip">${esc(t('train.seriesSkip'))}</button>
          <button class="btn btn-danger" id="trStop">${esc(t('train.seriesStop'))}</button>
        </div>
        <p class="series-next">${esc(t('train.seriesNext'))} ${esc(nxName)}</p>`;
      $('trSkip').addEventListener('click', skipInSeries);
      $('trStop').addEventListener('click', stopSeries);
      return;
    }
    el.trainBody.innerHTML = `
      <p class="notice"><b>${esc(name)}</b>${reps}</p>
      ${countRingHtml()}
      <div class="capture-bar"><i id="trBar"></i></div>
      <p class="hint" id="trMsg"></p>
      <div class="row"><button class="btn btn-ghost" id="trCancel2">${esc(t('train.cancel'))}</button></div>`;
    $('trCancel2').addEventListener('click', cancelCapture);
    return;
  }

  if (tr.phase === 'review') {
    setSteps(2);
    const n = tr.kind === 'static' ? tr.collector.samples.length : tr.collector.samples.length;
    const conflictHtml = tr.conflict
      ? `<p class="notice warn">${esc(t('train.conflict', { other: tr.conflict.gesture.text }))}</p>`
      : '';
    const head = tr.tooFew
      ? `<p class="notice danger">${esc(t('train.tooFew'))}</p>`
      : `<p class="notice ok">${esc(t('train.captured', { n }))} — <b>${esc(name)}</b></p>`;
    el.trainBody.innerHTML = `
      ${head}
      ${conflictHtml}
      <p class="hint">${esc(tr.tooFew ? t('train.tooFewHint') : t('train.testHint'))}</p>
      <div class="row">
        <button class="btn btn-primary" id="trSave"${tr.tooFew ? ' disabled' : ''}>${esc(t('train.save'))}</button>
        <button class="btn" id="trAgain">${esc(t('train.again'))}</button>
        <button class="btn btn-ghost" id="trCancel3">${esc(t('train.cancel'))}</button>
      </div>`;
    $('trSave').addEventListener('click', saveTraining);
    $('trAgain').addEventListener('click', () => {
      tr.phase = 'setup';
      tr.collector = null;
      tr.repIndex = 0;
      renderTrain();
    });
    $('trCancel3').addEventListener('click', () => {
      S.training = null;
      renderTrain();
    });
  }
}

function cancelCapture() {
  S.training = null;
  renderTrain();
}

function beginCapture() {
  const tr = S.training;
  tr.collector = tr.collector || new SampleCollector(tr.kind, tr.kind === 'static' ? 18 : 3);
  tr.phase = 'countdown';
  tr.countFrom = 3;
  tr.countAt = performance.now();
  renderTrain();
  tickCountdown();
}

function tickCountdown() {
  const tr = S.training;
  if (!tr || tr.phase !== 'countdown') return;
  const elapsed = performance.now() - tr.countAt;
  const left = 3 - Math.floor(elapsed / 700);
  const cEl = $('trCount');
  if (cEl) cEl.textContent = left > 0 ? String(left) : '\u25CF';
  setCountRing(Math.min(1, elapsed / 2100));
  if (left > 0) {
    requestAnimationFrame(tickCountdown);
  } else {
    tr.phase = 'capture';
    tr.captureStart = performance.now();
    const m = $('trMsg');
    if (m) m.textContent = tr.kind === 'static' ? t('train.holdNow') : t('train.doNow');
  }
}

/** Kadr kelganda chaqiriladi (onResults ichidan) */
function handleTrainingFrame(hands, now) {
  const tr = S.training;
  const col = tr.collector;
  const msg = $('trMsg');
  const bar = $('trBar');
  const cEl = $('trCount');

  if (!hands.length) {
    if (msg) msg.textContent = t('train.needHand');
    return;
  }

  if (tr.kind === 'static') {
    col.addStatic(hands, now, S.settings.mirrorSingle);
    if (bar) bar.style.width = Math.round(col.progress * 100) + '%';
    setCountRing(col.progress, true);
    if (cEl) cEl.textContent = col.samples.length + '/' + col.target;
    if (msg) msg.textContent = t('train.holdNow');
    if (col.done) finishCapture();
    return;
  }

  // harakatli: ~1.8 soniya yozamiz, keyin keyingi takror
  col.addFrame(hands, S.settings.mirrorSingle);
  const dur = now - tr.captureStart;
  const pr = Math.min(1, dur / 1800);
  if (bar) bar.style.width = Math.round(pr * 100) + '%';
  setCountRing(pr, true);
  if (cEl) cEl.textContent = tr.repIndex + 1 + '/3';
  if (msg) msg.textContent = t('train.doNow');

  /* Takrorni tugatish sharti: vaqt ham, kadrlar soni ham yetarli bo'lsin.
     Sekin qurilmada 1.8 soniyada bir necha kadrgina kelishi mumkin —
     unday takror yaroqsiz, shuning uchun biroz ko'proq kutamiz
     (lekin 4 soniyadan oshirmaymiz, aks holda cheksiz kutib qolamiz). */
  const enough = col.current.length >= 8;
  if ((dur > 1800 && enough) || dur > 4000) {
    col.endRepetition();
    tr.repIndex++;
    if (tr.repIndex >= 3) {
      finishCapture();
    } else {
      tr.phase = 'countdown';
      tr.countAt = performance.now();
      renderTrain();
      tickCountdown();
    }
  }
}

function finishCapture() {
  const tr = S.training;
  tr.phase = 'review';
  const kind = tr.kind;
  const handCount = tr.collector.handCount || 1;
  tr.handCount = handCount;
  // Yetarli namuna yig'ilmagan bo'lsa, buni yashirmaymiz
  tr.tooFew = tr.collector.samples.length < (kind === 'static' ? 5 : 1);
  tr.conflict = tr.tooFew
    ? null
    : S.recognizer.findConflict(tr.collector.samples, kind, handCount, null);

  // Ketma-ket rejimda to'xtamaymiz: o'zi saqlab, keyingisiga o'tadi
  if (tr.series && S.series) {
    if (tr.tooFew) {
      toast(t('train.tooFew'), 'err');
      S.series.index++;
      nextInSeries();
      return;
    }
    if (tr.conflict) {
      toast(t('train.conflict', { other: tr.conflict.gesture.text }), 'err');
    }
    saveTraining().then(() => {
      if (!S.series) return;
      S.series.saved++;
      S.series.index++;
      nextInSeries();
    });
    return;
  }

  renderTrain();
}

async function saveTraining() {
  const tr = S.training;
  if (!tr.collector || tr.collector.samples.length === 0) {
    toast(t('train.tooFew'), 'err');
    return;
  }
  const name = targetLabel(tr.target);
  const existing = gestureFor(tr.target.phraseId || tr.target.letterId);
  const rec = {
    id: existing ? existing.id : undefined,
    profileId: S.profileId,
    phraseId: tr.target.phraseId || null,
    letterId: tr.target.letterId || null,
    text: name,
    kind: tr.kind,
    handCount: tr.handCount || 1,
    samples: tr.kind === 'static' ? tr.collector.samples.map(packVec) : [],
    seqs: tr.kind === 'dynamic' ? tr.collector.samples.map(packVec) : [],
  };
  const wasSeries = !!tr.series;
  await store.saveGesture(rec);
  await loadGestures();
  S.training = null;
  if (!wasSeries) {
    renderAll();
    toast(t('train.saved') + ': ' + name, 'ok');
  }
}

/* ------------------------------------------------------------
   STANDART BAZA (base-model.json)
   ------------------------------------------------------------
   Loyiha bilan birga keladigan tayyor ishoralar. Yangi foydalanuvchi
   saytni ochganda ilova bo'sh emas, ishlaydigan holda ochiladi.
   Fayl ixtiyoriy: bo'lmasa ilova oddiygina bo'sh boshlanadi.

   Formati:
   { "format":"ishora-base", "version":1,
     "gestures":[ {phraseId|letterId, text, kind, handCount, samples, seqs} ] }
   ------------------------------------------------------------ */

async function fetchBaseModel() {
  try {
    const res = await fetch('base-model.json', { cache: 'no-cache' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.format !== 'ishora-base' || !Array.isArray(data.gestures)) return null;
    return data;
  } catch (e) {
    return null;
  }
}

/** Bazani joriy profilga qo'shadi. Mavjud ishora ustidan yozilmaydi. */
async function importBaseModel(data, { silent = false } = {}) {
  if (!data) {
    if (!silent) toast(t('set.baseNone'), 'err');
    return 0;
  }
  let n = 0;
  for (const g of data.gestures) {
    const key = g.phraseId || g.letterId;
    if (!key || gestureFor(key)) continue; // o'z ishorasi ustidan yozilmasin
    await store.saveGesture({
      profileId: S.profileId,
      phraseId: g.phraseId || null,
      letterId: g.letterId || null,
      text: g.text || key,
      kind: g.kind === 'dynamic' ? 'dynamic' : 'static',
      handCount: g.handCount || 1,
      samples: g.samples || [],
      seqs: g.seqs || [],
      fromBase: true,
    });
    n++;
  }
  if (n) {
    await loadGestures();
    renderAll();
    if (!silent) toast(t('set.baseLoaded', { n }), 'ok');
  } else if (!silent) {
    toast(t('set.baseNone'), 'err');
  }
  return n;
}

/** Joriy ishoralardan tarqatish uchun base-model.json yasaydi */
function downloadBaseModel() {
  const data = {
    format: 'ishora-base',
    version: 1,
    createdAt: new Date().toISOString(),
    gestures: S.gestures.map((g) => ({
      phraseId: g.phraseId || null,
      letterId: g.letterId || null,
      text: g.text,
      kind: g.kind,
      handCount: g.handCount,
      samples: (g.samples || []).map(packVec),
      seqs: (g.seqs || []).map(packVec),
    })),
  };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'base-model.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}

/* ------------------------------------------------------------
   SOZLAMALAR
   ------------------------------------------------------------ */

function renderSettings() {
  const s = S.settings;
  const bytes = '';
  el.setBody.innerHTML = `
    <h3>${esc(t('set.profile'))}</h3>
    <p class="hint">${esc(t('set.profileHint'))}</p>
    <div class="row" style="margin-bottom:18px">
      <input type="text" id="newProfile" placeholder="${esc(t('set.profileNamePh'))}" style="flex:1;min-width:160px" />
      <button class="btn" id="btnAddProfile">${esc(t('set.profileNew'))}</button>
      <button class="btn btn-danger" id="btnDelProfile">${esc(t('set.profileRemove'))}</button>
    </div>

    <h3>${esc(t('set.recognition'))}</h3>
    <label class="field"><span class="lbl">${esc(t('set.threshold'))}: <b id="thVal">${s.threshold.toFixed(2)}</b></span>
      <input type="range" id="setTh" min="0.2" max="0.9" step="0.01" value="${s.threshold}" />
      <span class="hint">${esc(t('set.thresholdHint'))}</span>
    </label>
    <label class="field"><span class="lbl">${esc(t('set.confirmFrames'))}: <b id="cfVal">${s.confirmFrames}</b></span>
      <input type="range" id="setCf" min="2" max="20" step="1" value="${s.confirmFrames}" />
      <span class="hint">${esc(t('set.confirmFramesHint'))}</span>
    </label>
    <label class="field"><span class="lbl">${esc(t('set.cooldown'))}: <b id="cdVal">${(s.cooldownMs / 1000).toFixed(1)}</b></span>
      <input type="range" id="setCd" min="300" max="4000" step="100" value="${s.cooldownMs}" />
    </label>
    <label class="field"><span class="lbl">${esc(t('set.quality'))}</span>
      <select id="setQ">
        <option value="full">${esc(t('set.qualityFull'))}</option>
        <option value="lite">${esc(t('set.qualityLite'))}</option>
      </select>
    </label>

    <h3>${esc(t('set.access'))}</h3>
    <label class="field"><span class="lbl">${esc(t('set.fontSize'))}: <b id="fsVal">${Math.round(s.fontSize * 100)}%</b></span>
      <input type="range" id="setFs" min="0.85" max="1.8" step="0.05" value="${s.fontSize}" />
    </label>
    <label class="switch"><input type="checkbox" id="setContrast" ${s.contrast ? 'checked' : ''} /><span>${esc(t('set.contrast'))}</span></label>
    <label class="switch"><input type="checkbox" id="setBig" ${s.bigButtons ? 'checked' : ''} /><span>${esc(t('set.bigButtons'))}</span></label>
    <label class="switch"><input type="checkbox" id="setRm" ${s.reduceMotion ? 'checked' : ''} /><span>${esc(t('set.reduceMotion'))}</span></label>
    <label class="switch"><input type="checkbox" id="setFx" ${s.effects !== 'off' ? 'checked' : ''} /><span>${esc(t('set.effects'))}</span></label>
    <p class="hint" style="margin:-6px 0 8px">${esc(t('set.effectsHint'))}</p>
    <label class="switch"><input type="checkbox" id="setSpeak" ${s.speakOnDetect ? 'checked' : ''} /><span>${esc(t('vocab.speakOnDetect'))}</span></label>
    <label class="field" style="margin-top:14px"><span class="lbl">${esc(t('set.voice'))}</span>
      <select id="setVoice"></select>
    </label>
    <label class="field"><span class="lbl">${esc(t('set.rate'))}: <b id="rtVal">${s.rate.toFixed(1)}</b></span>
      <input type="range" id="setRate" min="0.5" max="1.6" step="0.1" value="${s.rate}" />
    </label>
    <button class="btn" id="btnVoiceTest" style="margin-bottom:18px">${esc(t('set.voiceTest'))}</button>

    <h3>${esc(t('set.base'))}</h3>
    <p class="hint">${esc(t('set.baseHint'))}</p>
    <div class="row" style="margin-bottom:6px">
      <button class="btn" id="btnBaseLoad">${esc(t('set.baseLoad'))}</button>
      <button class="btn" id="btnBaseMake">${esc(t('set.baseMake'))}</button>
    </div>
    <p class="hint" style="margin-bottom:18px">${esc(t('set.baseMakeHint'))}</p>

    <h3>${esc(t('set.data'))}</h3>
    <p class="hint">${esc(t('set.dataHint'))}</p>
    <div class="row" style="margin-bottom:10px">
      <button class="btn" id="btnExport">${esc(t('set.export'))}</button>
      <button class="btn" id="btnImport">${esc(t('set.import'))}</button>
      <input type="file" id="fileImport" accept="application/json" hidden />
    </div>
    <p class="hint" id="storageInfo">${bytes}</p>
    <button class="btn btn-danger" id="btnReset">${esc(t('set.reset'))}</button>
  `;

  $('setQ').value = s.modelQuality;

  /* ovozlar ro'yxati */
  const vs = $('setVoice');
  if (!voices.length) {
    vs.innerHTML = `<option value="">${esc(t('set.voiceNone'))}</option>`;
  } else {
    vs.innerHTML =
      `<option value="">—</option>` +
      voices.map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');
    vs.value = s.voiceURI || '';
  }

  const bind = (id, key, fmtId, fmt, after) =>
    $(id).addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      S.settings[key] = store.setSetting(key, val);
      if (fmtId && $(fmtId)) $(fmtId).textContent = fmt(val);
      if (after) after(val);
      refreshRecognizer();
    });

  bind('setTh', 'threshold', 'thVal', (v) => v.toFixed(2));
  bind('setCf', 'confirmFrames', 'cfVal', (v) => String(v));
  bind('setCd', 'cooldownMs', 'cdVal', (v) => (v / 1000).toFixed(1));
  bind('setFs', 'fontSize', 'fsVal', (v) => Math.round(v * 100) + '%', applyAccessibility);
  bind('setRate', 'rate', 'rtVal', (v) => v.toFixed(1));

  $('setQ').addEventListener('change', (e) => {
    S.settings.modelQuality = store.setSetting('modelQuality', e.target.value);
    if (S.hands) {
      S.hands.setOptions({ modelComplexity: e.target.value === 'lite' ? 0 : 1 });
    }
  });
  const toggle = (id, key, after) =>
    $(id).addEventListener('change', (e) => {
      S.settings[key] = store.setSetting(key, e.target.checked);
      if (after) after();
    });
  toggle('setContrast', 'contrast', applyAccessibility);
  toggle('setBig', 'bigButtons', applyAccessibility);
  toggle('setRm', 'reduceMotion', applyAccessibility);
  $('setFx').addEventListener('change', (e) => {
    S.autoReduced = false;
    S.settings.effects = store.setSetting('effects', e.target.checked ? 'on' : 'off');
    applyAccessibility();
  });
  toggle('setSpeak', 'speakOnDetect');

  vs.addEventListener('change', (e) => {
    S.settings.voiceURI = store.setSetting('voiceURI', e.target.value);
  });
  $('btnVoiceTest').addEventListener('click', () => speak('Salom. Men sizga yordam beraman.'));

  /* profillar */
  $('btnAddProfile').addEventListener('click', async () => {
    const name = $('newProfile').value.trim();
    if (!name) return;
    const p = await store.addProfile(name);
    store.setSetting('activeProfileId', p.id);
    await switchProfile(p.id);
    toast(t('train.saved'), 'ok');
  });
  $('btnDelProfile').addEventListener('click', async () => {
    if (S.profiles.length <= 1) return;
    if (await confirmAsk(t('set.profileRemoveAsk'))) {
      await store.removeProfile(S.profileId);
      const { profiles, activeId } = await store.ensureProfile();
      S.profiles = profiles;
      await switchProfile(activeId);
    }
  });

  /* standart baza */
  $('btnBaseLoad').addEventListener('click', async () => {
    const data = await fetchBaseModel();
    await importBaseModel(data);
  });
  $('btnBaseMake').addEventListener('click', () => {
    if (!S.gestures.length) {
      toast(t('rec.emptyShort'), 'err');
      return;
    }
    downloadBaseModel();
  });

  /* zaxira */
  $('btnExport').addEventListener('click', async () => {
    const data = await store.exportAll();
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ishora-zaxira-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  });
  $('btnImport').addEventListener('click', () => $('fileImport').click());
  $('fileImport').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const n = await store.importAll(data, { merge: true });
      const { profiles, activeId } = await store.ensureProfile();
      S.profiles = profiles;
      await switchProfile(activeId);
      toast(t('set.imported', { n }), 'ok');
    } catch (err) {
      toast(t('set.importFail'), 'err');
    }
    e.target.value = '';
  });
  $('btnReset').addEventListener('click', async () => {
    if (await confirmAsk(t('set.resetAsk'))) {
      await store.clearAll();
      location.reload();
    }
  });

  store.usedBytes().then((b) => {
    if (b && $('storageInfo')) {
      $('storageInfo').textContent = t('set.storage') + ': ' + (b / 1048576).toFixed(1) + ' MB';
    }
  });
}

function applyAccessibility() {
  const s = S.settings;
  const r = document.documentElement;
  r.style.setProperty('--fs', s.fontSize);
  r.dataset.contrast = s.contrast ? '1' : '0';
  r.dataset.big = s.bigButtons ? '1' : '0';
  r.dataset.reduceMotion = s.reduceMotion ? '1' : '0';
  r.dataset.fx = s.effects === 'off' ? 'off' : 'on';
}

/* Sekin qurilmada effektlar kameradan resurs tortib oladi.
   Tanish aniqligi bezakdan muhimroq, shuning uchun fps uzoq vaqt
   past qolsa effektlarni o'zimiz o'chiramiz va buni aytamiz. */
let lowFpsSince = 0;
function maybeAutoReduce(fps) {
  if (S.settings.effects === 'off' || S.autoReduced) return;
  const now = performance.now();
  if (fps < 8) {
    if (!lowFpsSince) lowFpsSince = now;
    else if (now - lowFpsSince > 9000) {
      S.autoReduced = true;
      S.settings.effects = store.setSetting('effects', 'off');
      applyAccessibility();
      toast(t('set.effectsAuto'));
      if (S.tab === 'set') renderSettings();
    }
  } else {
    lowFpsSince = 0;
  }
}

/* ------------------------------------------------------------
   YORDAM
   ------------------------------------------------------------ */

function renderHelp() {
  const nl = (s) => esc(s).replace(/\n/g, '<br>');
  el.helpBody.innerHTML = `
    <h3>${esc(t('help.h1'))}</h3><p>${nl(t('help.p1'))}</p>
    <h3>${esc(t('help.h2'))}</h3><p>${nl(t('help.p2'))}</p>
    <h3 style="color:var(--warn)">${esc(t('help.h3'))}</h3><p>${nl(t('help.p3'))}</p>
    <h3>${esc(t('dict.title'))}</h3>
    <p>${esc(t('dict.intro'))}</p>
    <p>${esc(t('dict.use'))}</p>
    <div class="row" style="margin-bottom:10px">
      ${[
        ['https://imo-ishora.uz/dictionary/20-tez-tez-islatiladigan-sozlar', t('dict.catCommon')],
        ['https://imo-ishora.uz/dictionary/9-sifoxona', t('dict.catHospital')],
        ['https://imo-ishora.uz/dictionary/12-taomlar', t('dict.catFood')],
        ['https://imo-ishora.uz/dictionary/8-oila', t('dict.catFamily')],
        ['https://imo-ishora.uz/dictionary/7-tanisuv', t('dict.catMeet')],
        ['https://imo-ishora.uz/', t('dict.open')],
      ].map(([u, label]) => `<a class="btn btn-sm" href="${u}" target="_blank" rel="noopener">${esc(label)} ↗</a>`).join('')}
    </div>
    <p class="hint" style="margin-bottom:18px">${esc(t('dict.owner'))}</p>

    <h3>${esc(t('uzsl.title'))}</h3>
    <p>${esc(t('uzsl.note'))}</p>
    <p class="hint">${esc(t('uzsl.source'))}</p>
    <h3>${esc(t('help.h4'))}</h3><p>${nl(t('help.p4'))}</p>
    <p class="notice" id="swInfo"></p>`;
  const sw = $('swInfo');
  if (sw) {
    sw.textContent = navigator.serviceWorker && navigator.serviceWorker.controller
      ? t('help.offlineOk')
      : t('help.offlineWait');
  }
}

/* ------------------------------------------------------------
   BO'LIMLAR
   ------------------------------------------------------------ */

/* ---------- IKKI EKRAN ----------
   say   — kundalik muloqot: gap, kamera, tezkor tugmalar, klaviatura
   setup — sozlash: ishoralar, alifbo, sozlamalar, yordam
   Ajratishning sababi: ilovani har kuni ishlatadigan odam o'rgatish va
   sozlash bo'limlarini ko'rishi shart emas, ular faqat chalg'itadi. */

const SCREEN_FIRST = { say: 'quick', setup: 'lugat' };

function switchScreen(name) {
  S.screen = name;
  document.querySelectorAll('[data-screen]').forEach((b) => {
    if (b.classList.contains('screen-btn')) {
      b.setAttribute('aria-selected', String(b.dataset.screen === name));
    } else {
      b.hidden = b.dataset.screen !== name;
    }
  });
  // sozlash ekranida katta matn maydoni kerak emas
  const say = document.querySelector('.say');
  if (say) say.hidden = name === 'setup';
  $('modeBar').hidden = name === 'setup';
  // profil va til tanlovi faqat sozlash ekranida
  const cfg = $('topConfig');
  if (cfg) cfg.hidden = name !== 'setup';
  const card = document.querySelector('.card');
  if (name === 'say') {
    S.panelsClosed = true;
    card.classList.add('panels-closed');
    el.tabs.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', 'false'));
    el.tabPill.style.opacity = '0';
    S.tab = 'quick';
  } else {
    S.panelsClosed = false;
    card.classList.remove('panels-closed');
    el.tabPill.style.opacity = '';
    switchTab(SCREEN_FIRST[name]);
  }
}

/** Tanlangan bo'lim ostidagi "tabletka"ni siljitadi */
function moveTabPill() {
  const active = el.tabs.querySelector('[aria-selected="true"]');
  if (!active || !el.tabPill) return;
  el.tabPill.style.width = active.offsetWidth + 'px';
  el.tabPill.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}
window.addEventListener('resize', moveTabPill);

/* Muloqot ekranida bo'lim tugmasi kalit vazifasini bajaradi:
   bir bosilsa ochiladi, yana bosilsa yopiladi. Shunda birinchi
   ekranda e'tibor kamerada qoladi. */
function toggleTab(name) {
  if (S.screen === 'say' && S.tab === name && !S.panelsClosed) {
    S.panelsClosed = true;
    document.querySelector('.card').classList.add('panels-closed');
    el.tabs.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', 'false'));
    el.tabPill.style.opacity = '0';
    return;
  }
  S.panelsClosed = false;
  document.querySelector('.card').classList.remove('panels-closed');
  el.tabPill.style.opacity = '';
  switchTab(name);
}

function switchTab(name) {
  S.tab = name;
  el.tabs.querySelectorAll('[data-tab]').forEach((b) =>
    b.setAttribute('aria-selected', String(b.dataset.tab === name))
  );
  moveTabPill();
  // O'rgatish alohida bo'lim emas: u "Ishoralar" ichida ochiladi.
  const training = !!(S.training || S.series);
  ['lugat', 'uzsl', 'base', 'vocab', 'quick', 'kb', 'alpha', 'train', 'set', 'help'].forEach((n) => {
    const p = $('panel-' + n);
    if (!p) return;
    if (n === 'vocab') p.hidden = !(name === 'vocab' && !training);
    else if (n === 'train') p.hidden = !(name === 'vocab' && training);
    else p.hidden = n !== name;
  });
  if (name === 'set') renderSettings();
  if (name === 'help') renderHelp();
  if (name === 'train') renderTrain();
  if (name === 'kb') renderKeyboard();
  if (name === 'base') renderBase();
  if (name === 'uzsl') renderUzslSigns();
  if (name === 'lugat') renderLugat();
  if (name === 'vocab') {
    if (S.training || S.series) renderTrain();
    else renderVocab();
  }
}

/** O'rgatish boshlanganda/tugaganda panelni almashtirish */
function syncTrainPanel() {
  if (S.tab !== 'vocab') return;
  const training = !!(S.training || S.series);
  const pv = $('panel-vocab');
  const pt = $('panel-train');
  if (pv) pv.hidden = training;
  if (pt) pt.hidden = !training;
}

el.tabs.querySelectorAll('[data-tab]').forEach((b) =>
  b.addEventListener('click', () => toggleTab(b.dataset.tab))
);
document.querySelectorAll('.screen-btn').forEach((b) =>
  b.addEventListener('click', () => switchScreen(b.dataset.screen))
);

/* ------------------------------------------------------------
   PROFIL
   ------------------------------------------------------------ */

function renderProfiles() {
  el.profileSelect.innerHTML = S.profiles
    .map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`)
    .join('');
  el.profileSelect.value = S.profileId;
}

async function switchProfile(id) {
  S.profileId = id;
  store.setSetting('activeProfileId', id);
  loadCustom();
  loadBuiltinMap();
  await loadGestures();
  renderProfiles();
  renderAll();
}

el.profileSelect.addEventListener('change', (e) => switchProfile(e.target.value));

/* ------------------------------------------------------------
   TIL
   ------------------------------------------------------------ */

function renderLangs() {
  el.langSelect.innerHTML = Object.keys(LANGS)
    .map((k) => `<option value="${k}">${esc(LANGS[k]._name)}</option>`)
    .join('');
  el.langSelect.value = getLang();
}
el.langSelect.addEventListener('change', (e) => {
  setLang(e.target.value);
  renderAll();
});

/* ------------------------------------------------------------
   UMUMIY QAYTA CHIZISH
   ------------------------------------------------------------ */

function renderAll() {
  applyI18n();
  renderBase();
  renderVocab();
  renderQuick();
  renderAlpha();
  renderText();
  refreshRecognizer();
  if (S.tab === 'set') renderSettings();
  if (S.tab === 'help') renderHelp();
  if (S.tab === 'vocab' && (S.training || S.series)) renderTrain();
  syncTrainPanel();
  el.camToggle.textContent = S.camera.on ? t('cam.stop') : t('cam.start');
  if (!S.camera.on) el.stageMsg.textContent = t('cam.start');
}

/* ------------------------------------------------------------
   ISHGA TUSHIRISH
   ------------------------------------------------------------ */

async function init() {
  initLang();
  renderLangs();
  applyAccessibility();

  /* oyna effekti */
  el.mirrorView.checked = S.settings.mirrorView;
  el.stage.classList.toggle('mirrored', S.settings.mirrorView);
  el.mirrorView.addEventListener('change', (e) => {
    S.settings.mirrorView = store.setSetting('mirrorView', e.target.checked);
    el.stage.classList.toggle('mirrored', e.target.checked);
  });

  /* kirish rejimi */
  if (el.modeSelect) {
    el.modeSelect.value = S.mode;
    el.modeSelect.addEventListener('change', (e) => setMode(e.target.value));
  }
  document.querySelectorAll('[data-mode]').forEach((b) =>
    b.addEventListener('click', () => setMode(b.dataset.mode))
  );
  $('modeHow').addEventListener('click', () => {
    switchScreen('setup');
    switchTab(S.mode === 'uzsl' ? 'uzsl' : S.mode === 'lugat' ? 'lugat' : 'base');
  });

  // oxirgi tanlangan rejim: har safar qayta tanlash shart emas
  const savedMode = store.getSetting('mode', 'vocab');
  if ([...el.modeSelect.options].some((x) => x.value === savedMode)) applyMode(savedMode);

  try {
    const { profiles, activeId } = await store.ensureProfile();
    S.profiles = profiles;
    S.profileId = activeId;
    loadCustom();
    loadBuiltinMap();
    await loadGestures();
  } catch (e) {
    toast('Xotira ochilmadi: ' + e.message, 'err');
  }

  renderProfiles();
  renderAll();
  switchScreen('say');
  el.watchPanel.classList.toggle('cam-off', !S.camera.on);
  el.camCall.classList.toggle('on', !S.camera.on);
  el.camCallBtn.addEventListener('click', () => startCamera());
  moveTabPill();
  setStatus('off', t('cam.start'));

  /* Birinchi ochilish: ishora umuman bo'lmasa, standart bazani
     jimgina yuklaymiz — ilova bo'sh emas, ishlaydigan holda ochiladi. */
  if (S.gestures.length === 0) {
    const base = await fetchBaseModel();
    if (base) {
      const n = await importBaseModel(base, { silent: true });
      if (n) toast(t('set.baseLoaded', { n }), 'ok');
    }
  }

  /* Kamerani avtomatik yoqish: faqat foydalanuvchi ilgari o'zi yoqqan
     va brauzer ruxsatni eslab qolgan bo'lsa. Birinchi tashrifda
     hech kimdan so'ralmaydi. */
  if (S.settings.autoCamera) {
    try {
      const st = await navigator.permissions.query({ name: 'camera' });
      if (st.state === 'granted') startCamera();
    } catch (e) {
      /* ba'zi brauzerlarda permissions.query yo'q — o'tkazib yuboramiz */
    }
  }

  /* oflayn ishlash */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* oflayn bo'lmasa ham ishlaydi */
    });
  }
}

init();

/* Nosozliklarni tekshirish va avtomatik sinovlar uchun.
   __feed() — tayyor nuqtalarni to'g'ridan-to'g'ri quvurga uzatadi
   (kamerasiz sinab ko'rish imkonini beradi). */
S.__feed = onResults;
S.__render = renderAll;
window.ISHORA = S;
