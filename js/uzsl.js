/* ============================================================
   uzsl.js — UzSL rejimi: 50 ta o'zbek imo-ishorasi
   ------------------------------------------------------------
   MANBA VA RUXSAT

   Model va uning oldindan qayta ishlash mantig'i quyidagi ilmiy
   loyihadan olingan (muallifning ruxsati bilan):

     "Vision-Based Isolated Dynamic Uzbek Sign Language (UzSL)
      Recognition with Manual and Non-Manual Features"
     https://github.com/akkomron/uzslr-isolated-dynamic

   PyTorch modeli ONNX formatiga o'tkazilgan. O'tkazish to'g'riligi
   raqamli tekshiruvdan o'tgan: bir xil kirishda PyTorch va ONNX
   chiqishlari 2e-06 aniqlikda mos keladi.

   ------------------------------------------------------------
   NEGA ALOHIDA REJIM?

   Bu model asosiy ilovadan butunlay boshqacha ishlaydi:

   1. U YUZNI talab qiladi. Kirishdagi 118 nuqtadan 76 tasi yuz
      (lab 40, ko'z 32, burun 4) — imo-ishora tilida yuz ifodasi
      grammatik ma'no tashiydi. Yuz ko'rinmasa, model ishlamaydi.
   2. U MediaPipe Holistic ishlatadi (yuz + tana + ikki qo'l),
      asosiy ilova esa faqat Hands (qo'l) ishlatadi.
   3. Qo'shimcha ~48 MB yuklab olinadi.

   Shuning uchun u asosiy rejimni ALMASHTIRMAYDI, balki yonida
   turadi va faqat foydalanuvchi so'raganda yuklanadi. Karavotda
   yotgan, niqob taqqan yoki yuzi kameraga ko'rinmaydigan
   foydalanuvchi uchun asosiy rejim ishlayverishi kerak.
   ============================================================ */

/* Og'ir kutubxonalar CDN'dan yuklanadi, loyiha ichida saqlanmaydi:
   Holistic (~26 MB) + ONNX Runtime (~15 MB) omborni haddan tashqari
   kattalashtirardi va GitHub veb-interfeysi orqali yuklab bo'lmasdi.
   Birinchi marta UzSL rejimi yoqilganda internet kerak; keyin
   Service Worker ularni keshlaydi va oflayn ham ishlayveradi.
   Model esa (7 MB) loyihaning o'zida — u bizning faylimiz. */
/* window.UZSL_CDN berilsa, kutubxonalar o'sha manzildan olinadi —
   o'z serveringizda saqlamoqchi bo'lsangiz shundan foydalaning. */
const CDN = (typeof window !== 'undefined' && window.UZSL_CDN) || 'https://cdn.jsdelivr.net/npm/';
/* Holistic versiyasi model o'rgatilgan loyihadagi bilan bir xil:
   boshqa versiya nuqtalarni biroz boshqacha hisoblashi mumkin. */
const BASE = {
  holistic: CDN + '@mediapipe/holistic@0.5.1635989137/',
  ort: CDN + 'onnxruntime-web@1.31.1/dist/',
  model: 'models/uzsl-50.onnx',
  labels: 'models/uzsl-50-labels.json',
  bigModel: 'models/lugat.onnx',
  bigLabels: 'models/lugat-labels.json',
};

export const FRAMES = 32; // model aynan 32 kadr kutadi
const MIN_FRAMES = 5; // bundan kam kadrdan ishonchli natija chiqmaydi
const MIN_MS = 350; // bundan qisqa harakat ishora emas
const MAX_MS = 3000; // bitta ishoraga ajratilgan eng ko'p vaqt
const MAX_BIG_MS = 5500; // lug'atda ikki bo'g'inli, uzunroq ishoralar bor
const PRE_MS = 200; // qo'l ko'rinishidan oldingi qism ham modelga kerak
const TAIL_MS = 100;
const GAP_MS = 300; // qo'l shuncha vaqt ko'rinmasa, ishora tugagan
const TRAIN_ASPECT = 16 / 9; // model 1280x720 kadrlarda o'rgatilgan
const VEC = 1662; // yuz 468*3 + tana 33*4 + o'ng qo'l 21*3 + chap qo'l 21*3

/** Kadrdagi nuqtalarni modelga mos tartibda bitta vektorga yig'adi.
 *  Tartib modelni o'rgatishda ishlatilgan tartib bilan bir xil bo'lishi
 *  SHART — aks holda model mutlaqo boshqa narsani taniydi.
 *  Topilmagan qism nol bo'lib qoladi (asl loyihada ham shunday). */
export function packFrame(res, aspect = TRAIN_ASPECT) {
  const v = new Float32Array(VEC);
  let o = 0;
  if (res.faceLandmarks) for (const l of res.faceLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; }
  else o += 468 * 3;
  if (res.poseLandmarks) for (const l of res.poseLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; v[o++] = l.visibility ?? 0; }
  else o += 33 * 4;
  if (res.rightHandLandmarks) for (const l of res.rightHandLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; }
  else o += 21 * 3;
  if (res.leftHandLandmarks) for (const l of res.leftHandLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; }
  // Tik ushlangan telefonda gavda kadrga nisbatan kengroq ko'rinadi.
  // x ni model ko'rgan kadr nisbatiga keltiramiz (0 = topilmagan nuqta).
  const k = aspect / TRAIN_ASPECT;
  if (Math.abs(k - 1) > 0.01) {
    for (let i = 0; i < VEC; ) {
      if (v[i]) v[i] = 0.5 + (v[i] - 0.5) * k;
      i += i >= 1404 && i < 1536 ? 4 : 3;
    }
  }
  return v;
}

/** Har xil tezlikda kelgan {t, v} kadrlarni vaqt bo'yicha bir tekis 32 taga keltiradi */
export function resample(items) {
  const t0 = items[0].t;
  const span = items[items.length - 1].t - t0;
  let j = 0;
  return Array.from({ length: FRAMES }, (_, i) => {
    const want = t0 + (span * i) / (FRAMES - 1);
    while (j < items.length - 1 && Math.abs(items[j + 1].t - want) <= Math.abs(items[j].t - want)) j++;
    return items[j].v;
  });
}

/** Ishora videosining manzili (fayl nomida apostrof yo'q) */
export const signVideo = (id) => 'signs/' + id.replace(/'/g, '') + '.mp4';

/** Skript faylini bir marta yuklash */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.dataset.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Yuklanmadi: ' + src));
    document.head.appendChild(s);
  });
}

import { takeFrame, isRaised, featurize, DIM, STEPS } from './lugatnet.js';

export class UzslEngine {
  constructor() {
    this.big = false; // true — 1454 so'zli lug'at modeli
    this.bigSession = null;
    this.bigLabels = [];
    this.ready = false;
    this.loading = false;
    this.labels = [];
    this.session = null;
    this.holistic = null;
    this.buf = [];
    this.onResult = null; // ([{label, conf} x3], xato) => void
    this.onProgress = null; // (0..1) => void
    this.onFrame = null; // (results) => void  — chizish uchun
    this._busy = false;
    this._lastEmit = 0;
    this._start = 0; // ishora boshlangan vaqt (0 = kutilmoqda)
    this._lastHand = 0;
    this._locked = false; // natijadan keyin qo'l tushishini kutadi
  }

  /** Lug'at modelini yuklaydi (load() dan keyin) */
  async loadBig(onStatus) {
    if (this.bigSession) return;
    onStatus && onStatus('model');
    this.bigLabels = await fetch(BASE.bigLabels).then((r) => {
      if (!r.ok) throw new Error('lugat-labels ' + r.status);
      return r.json();
    });
    this.bigSession = await window.ort.InferenceSession.create(BASE.bigModel, { executionProviders: ['wasm'] });
  }

  /** Og'ir fayllarni yuklaydi. onStatus(matn) — jarayonni ko'rsatish uchun. */
  async load(onStatus) {
    if (this.ready || this.loading) return this.ready;
    this.loading = true;
    try {
      onStatus && onStatus('labels');
      this.labels = await fetch(BASE.labels).then((r) => r.json());

      onStatus && onStatus('runtime');
      await loadScript(BASE.ort + 'ort.wasm.min.js');
      const ort = window.ort;
      // To'liq manzil kerak: ORT wasm yordamchisini modul sifatida yuklaydi,
      // nisbiy yo'l esa modul manzili sifatida qabul qilinmaydi.
      ort.env.wasm.wasmPaths = BASE.ort;
      ort.env.wasm.numThreads = 1; // oddiy sahifada ko'p oqim ishlamaydi
      ort.env.wasm.simd = true;

      onStatus && onStatus('model');
      this.session = await ort.InferenceSession.create(BASE.model, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });

      onStatus && onStatus('holistic');
      await loadScript(BASE.holistic + 'holistic.js');
      const H = window.Holistic;
      if (!H) throw new Error('Holistic yuklanmadi');
      this.holistic = new H({ locateFile: (f) => BASE.holistic + f });
      this.holistic.setOptions({
        modelComplexity: 0,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        refineFaceLandmarks: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      this.holistic.onResults((r) => this._onResults(r));
      await this.holistic.initialize();

      this.ready = true;
      return true;
    } finally {
      this.loading = false;
    }
  }

  reset() {
    this.buf = [];
    this._start = 0;
    this._locked = false;
    this.onProgress && this.onProgress(0);
  }

  /** Video kadrini uzatish */
  async send(video) {
    if (!this.ready || this._busy) return;
    this._busy = true;
    this._aspect = video.videoWidth ? video.videoWidth / video.videoHeight : TRAIN_ASPECT;
    try {
      await this.holistic.send({ image: video });
    } catch (e) {
      /* kadr tashlab ketilishi mumkin */
    }
    this._busy = false;
  }

  _onResults(res) {
    this.onFrame && this.onFrame(res);
    if (this.big) {
      const f = takeFrame(res, this._aspect);
      this._frame(f, isRaised(f), performance.now());
      return;
    }
    const hands = !!(res.rightHandLandmarks || res.leftHandLandmarks);
    this._frame(packFrame(res, this._aspect), hands, performance.now());
  }

  /* Ishora qo'l ko'ringanda boshlanadi va qo'l tushganda tugaydi. Shunda
     tez ham, sekin ham bajarsa bo'ladi, telefon tezligi ham muhim emas.
     Oradagi qo'l topilmagan kadrlar TASHLANMAYDI: model shunday kadrlar
     bilan o'rgatilgan, ularsiz xato javoblar ko'payadi. */
  _frame(v, hands, now) {
    if (hands) this._lastHand = now;
    const gone = now - this._lastHand > GAP_MS;

    if (this._locked) {
      if (!gone) return;
      this.reset();
    }
    this.buf.push({ t: now, v });
    if (!this._start) {
      while (now - this.buf[0].t > PRE_MS) this.buf.shift();
      if (hands) this._start = now;
      return;
    }
    const max = this.big ? MAX_BIG_MS : MAX_MS;
    const long = now - this._start >= max;
    this.onProgress && this.onProgress(Math.min(1, (now - this._start) / max));
    if (!gone && !long) return;

    const items = this.buf.filter((f) => f.t <= this._lastHand + TAIL_MS);
    const enough = items.length >= MIN_FRAMES && this._lastHand - this._start >= MIN_MS;
    this.reset();
    this._locked = long && !gone;
    if (!enough) return;
    if (this.big) this._predictBig(items);
    else this._predict(resample(items));
  }

  async _predictBig(items) {
    const x = featurize(items);
    if (!x || !this.bigSession) return;
    try {
      const out = await this.bigSession.run({ x: new window.ort.Tensor('float32', x, [1, DIM, STEPS]) });
      const top = Array.from(out.s.data, (conf, i) => ({ label: this.bigLabels[i], conf }))
        .sort((a, b) => b.conf - a.conf)
        .slice(0, 5);
      // O'zi yozib yubormaydi: model ko'rmagan odamda "ishonchli" javoblarning
      // ham yarmi xato chiqdi. So'zni doim foydalanuvchi tanlaydi.
      top.sure = false;
      if (this.big) this.onResult && this.onResult(top);
    } catch (e) {
      this.onResult && this.onResult(null, e);
    }
  }

  async _predict(frames) {
    if (!this.session) return;
    const flat = new Float32Array(FRAMES * VEC);
    for (let i = 0; i < FRAMES; i++) flat.set(frames[i], i * VEC);

    try {
      const ort = window.ort;
      const t = new ort.Tensor('float32', flat, [FRAMES, VEC]);
      const out = await this.session.run({ landmarks: t });
      const logits = out.logits.data;

      // softmax
      let max = -Infinity;
      for (const v of logits) if (v > max) max = v;
      let sum = 0;
      const probs = new Float64Array(logits.length);
      for (let i = 0; i < logits.length; i++) {
        probs[i] = Math.exp(logits[i] - max);
        sum += probs[i];
      }
      const top = Array.from(probs, (p, i) => ({ label: this.labels[i], conf: p / sum }))
        .sort((x, y) => y.conf - x.conf)
        .slice(0, 3);
      top.sure = top[0].conf >= 0.7;
      this.onResult && this.onResult(top);
    } catch (e) {
      this.onResult && this.onResult(null, e);
    }
  }

  dispose() {
    try {
      this.holistic && this.holistic.close();
    } catch (e) {
      /* e'tiborsiz */
    }
    this.holistic = null;
    this.session = null;
    this.ready = false;
    this.buf = [];
  }
}

/** Model taniydigan 50 ta ishora (interfeysda ko'rsatish uchun).
 *  Tartib model chiqishidagi sinflar tartibi bilan bir xil. */
export const UZSL_SIGNS = ["assalomu_alaykum", "bahor", "birga", "bo'sh", "bosh_kiyim", "boshlanishi", "bozor", "eshik", "futbol", "iltimos", "internet", "javob", "jismoniy_tarbiya", "karam", "kartoshka", "kichik", "kitob", "ko'prik", "likopcha", "maktab", "mehmonxona", "mehribon", "metro", "musiqa", "o'simlik_yog'i", "o'ynash", "ochish", "ot", "ovqat_tayyorlash", "oxiri", "poezd", "pomidor", "qidirish", "qish", "qo'ziqorin", "qor", "qorong'i", "quyon", "restoran", "sariyog'", "shokolad", "sovun", "stakan", "televizor", "tosh", "toza", "turish", "yomg'ir", "yopish", "yordam_berish"];

/** "assalomu_alaykum" -> "Assalomu alaykum" */
export function prettyLabel(id) {
  if (!id) return '';
  const s = id.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
