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
};

export const FRAMES = 32; // model aynan 32 kadr kutadi
const VEC = 1662; // yuz 468*3 + tana 33*4 + o'ng qo'l 21*3 + chap qo'l 21*3

/** Kadrdagi nuqtalarni modelga mos tartibda bitta vektorga yig'adi.
 *  Tartib modelni o'rgatishda ishlatilgan tartib bilan bir xil bo'lishi
 *  SHART — aks holda model mutlaqo boshqa narsani taniydi.
 *  Topilmagan qism nol bo'lib qoladi (asl loyihada ham shunday). */
export function packFrame(res) {
  const v = new Float32Array(VEC);
  let o = 0;
  if (res.faceLandmarks) for (const l of res.faceLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; }
  else o += 468 * 3;
  if (res.poseLandmarks) for (const l of res.poseLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; v[o++] = l.visibility ?? 0; }
  else o += 33 * 4;
  if (res.rightHandLandmarks) for (const l of res.rightHandLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; }
  else o += 21 * 3;
  if (res.leftHandLandmarks) for (const l of res.leftHandLandmarks) { v[o++] = l.x; v[o++] = l.y; v[o++] = l.z; }
  return v;
}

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

export class UzslEngine {
  constructor() {
    this.ready = false;
    this.loading = false;
    this.labels = [];
    this.session = null;
    this.holistic = null;
    this.buf = [];
    this.onResult = null; // (label, confidence) => void
    this.onProgress = null; // (0..1) => void
    this.onFrame = null; // (results) => void  — chizish uchun
    this._busy = false;
    this._lastEmit = 0;
    this._absent = 0;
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
    this._absent = 0;
    this.onProgress && this.onProgress(0);
  }

  /** Video kadrini uzatish */
  async send(video) {
    if (!this.ready || this._busy) return;
    this._busy = true;
    try {
      await this.holistic.send({ image: video });
    } catch (e) {
      /* kadr tashlab ketilishi mumkin */
    }
    this._busy = false;
  }

  _onResults(res) {
    this.onFrame && this.onFrame(res);

    const hands = !!(res.rightHandLandmarks || res.leftHandLandmarks);
    if (!hands) {
      // Qo'l yo'qolsa yig'ishni to'xtatamiz: yarim to'lgan buferdan
      // chiqqan bashorat tasodifiy bo'ladi.
      if (this.buf.length) {
        this._absent++;
        if (this._absent > 4) this.reset();
      }
      return;
    }
    this._absent = 0;

    this.buf.push(packFrame(res));
    this.onProgress && this.onProgress(this.buf.length / FRAMES);

    if (this.buf.length >= FRAMES) {
      const frames = this.buf.slice(0, FRAMES);
      this.buf = [];
      this.onProgress && this.onProgress(1);
      this._predict(frames);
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
      let bi = 0;
      for (let i = 1; i < probs.length; i++) if (probs[i] > probs[bi]) bi = i;
      const conf = probs[bi] / sum;

      this.onResult && this.onResult(this.labels[bi] || String(bi), conf);
    } catch (e) {
      this.onResult && this.onResult(null, 0, e);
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
