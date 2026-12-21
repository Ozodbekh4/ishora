/* ============================================================
   recognizer.js — ishorani tanib olish yadrosi
   ------------------------------------------------------------
   Kirish:  MediaPipe Hands natijasi (har qo'l uchun 21 nuqta).
   Chiqish: ishora nomi + ishonch darajasi.

   ISHLASH TARTIBI
   ---------------
   1) XUSUSIYAT VEKTORI (features)
      Har bir qo'l uchun mahalliy koordinata tizimi quriladi:
        - markaz  : bilak (0-nuqta)
        - o'lcham : bilak -> o'rta barmoq asosi masofasi
        - o'qlar  : u (kaft yuqorisi), n (kaft normali), r (u x n)
      Barcha nuqtalar shu tizimga ko'chiriladi -> qo'lning kattaligi,
      kameragacha masofasi va burilishi natijaga ta'sir qilmaydi.
      Burilish ma'nosini yo'qotmaslik uchun u va n vektorlari
      kadr koordinatasida alohida saqlanadi (masalan "bosh barmoq
      yuqoriga" va "bosh barmoq pastga" shakli bir xil, yo'nalishi har xil).

   2) IKKI QO'L
      A uyasi = chap qo'l, B uyasi = o'ng qo'l. Qo'shimcha ravishda
      qo'llar orasidagi nisbiy joylashuv saqlanadi — ikki qo'lli
      ishoralarda eng muhim belgi shu.
      Bitta qo'l bo'lsa, u doim A uyasiga tushadi va (sozlamaga ko'ra)
      o'ng qo'l fazosiga aylantiriladi — shunda ishora ikkala qo'l
      bilan ham ishlaydi.

   3) TASNIFLASH
      - Qimirlamaydigan ishora  -> KNN (eng yaqin namuna)
      - Harakatli ishora        -> DTW (trayektoriyalarni solishtirish)
      Ishora qabul qilinishi uchun u bir necha kadr ketma-ket
      barqaror tanilishi kerak (confirmFrames).
   ============================================================ */

/* ---------- vektor yordamchilari ---------- */
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) });
const len = (a) => Math.hypot(a.x, a.y, a.z || 0);
const scale = (a, k) => ({ x: a.x * k, y: a.y * k, z: (a.z || 0) * k });
const dot = (a, b) => a.x * b.x + a.y * b.y + (a.z || 0) * (b.z || 0);
const cross = (a, b) => ({
  x: a.y * (b.z || 0) - (a.z || 0) * b.y,
  y: (a.z || 0) * b.x - a.x * (b.z || 0),
  z: a.x * b.y - a.y * b.x,
});
function unit(a) {
  const l = len(a) || 1e-6;
  return scale(a, 1 / l);
}

/* ---------- o'lchamlar ---------- */
export const HAND_DIMS = 69; // 63 shakl + 3 (u) + 3 (n)
export const STATIC_DIMS = HAND_DIMS * 2 + 3 + 2; // = 143
export const SEQ_FRAMES = 16; // harakatli ishora uchun kadrlar soni
export const SEQ_DIMS = 34; // bir kadrdagi qisqartirilgan tavsif

const FINGERTIPS = [4, 8, 12, 16, 20];

/* Masofani hisoblashda har bir qism qanchalik muhim */
const WEIGHTS = (() => {
  const w = new Float32Array(STATIC_DIMS);
  for (let h = 0; h < 2; h++) {
    const o = h * HAND_DIMS;
    for (let i = 0; i < 63; i++) w[o + i] = 1.0; // shakl
    for (let i = 63; i < 69; i++) w[o + i] = 2.0; // yo'nalish
  }
  w[138] = w[139] = w[140] = 2.5; // qo'llar orasidagi masofa
  w[141] = w[142] = 5.0; // qo'l bor/yo'qligi
  return w;
})();

/* ============================================================
   XUSUSIYAT VEKTORI
   ============================================================ */

/** Bitta qo'l uchun mahalliy koordinata tizimi */
function handFrame(lm) {
  const wrist = lm[0];
  const up = unit(sub(lm[9], wrist)); // bilak -> o'rta barmoq asosi
  const side = sub(lm[5], lm[17]); // jimjiloq asosi -> ko'rsatkich asosi
  let nrm = cross(up, side);
  if (len(nrm) < 1e-6) nrm = { x: 0, y: 0, z: 1 };
  nrm = unit(nrm);
  const right = unit(cross(nrm, up));
  const s = len(sub(lm[9], wrist)) || 1e-6;
  return { wrist, up, nrm, right, s };
}

/** Qo'lni mahalliy tizimga ko'chirish -> 63 ta son */
function shapeOf(lm, f, mirror) {
  const out = new Float32Array(63);
  for (let i = 0; i < 21; i++) {
    const d = sub(lm[i], f.wrist);
    let a = dot(d, f.right) / f.s;
    const b = dot(d, f.up) / f.s;
    const c = dot(d, f.nrm) / f.s;
    if (mirror) a = -a;
    out[i * 3] = a;
    out[i * 3 + 1] = b;
    out[i * 3 + 2] = c;
  }
  return out;
}

/**
 * MediaPipe natijasidan statik xususiyat vektorini quradi.
 * @param {Array} hands  [{landmarks, label}]  label: 'Left' | 'Right'
 * @param {boolean} mirrorSingle  bitta qo'lni o'ng qo'l fazosiga keltirish
 */
export function buildStatic(hands, mirrorSingle = true) {
  const v = new Float32Array(STATIC_DIMS);
  if (!hands || hands.length === 0) return null;

  let slotA = null;
  let slotB = null;

  if (hands.length === 1) {
    const h = hands[0];
    slotA = { lm: h.landmarks, mirror: mirrorSingle && h.label === 'Left' };
  } else {
    const left = hands.find((h) => h.label === 'Left') || hands[0];
    const right = hands.find((h) => h !== left) || hands[1];
    slotA = { lm: left.landmarks, mirror: false };
    slotB = { lm: right.landmarks, mirror: false };
  }

  let frameA = null;
  [slotA, slotB].forEach((slot, idx) => {
    if (!slot) return;
    const f = handFrame(slot.lm);
    if (idx === 0) frameA = f;
    const sh = shapeOf(slot.lm, f, slot.mirror);
    const o = idx * HAND_DIMS;
    v.set(sh, o);
    const mx = slot.mirror ? -1 : 1;
    v[o + 63] = f.up.x * mx;
    v[o + 64] = f.up.y;
    v[o + 65] = f.up.z || 0;
    v[o + 66] = f.nrm.x * mx;
    v[o + 67] = f.nrm.y;
    v[o + 68] = f.nrm.z || 0;
    v[141 + idx] = 1;
  });

  if (slotA && slotB && frameA) {
    const d = sub(slotB.lm[0], slotA.lm[0]);
    v[138] = d.x / frameA.s;
    v[139] = d.y / frameA.s;
    v[140] = (d.z || 0) / frameA.s;
  }

  return v;
}

/** Harakatli ishora uchun bir kadrning qisqa tavsifi (34 son) */
export function buildSeqFrame(hands, mirrorSingle = true) {
  const v = new Float32Array(SEQ_DIMS);
  if (!hands || hands.length === 0) return v;

  let order;
  if (hands.length === 1) {
    order = [{ h: hands[0], mirror: mirrorSingle && hands[0].label === 'Left' }, null];
  } else {
    const left = hands.find((h) => h.label === 'Left') || hands[0];
    const right = hands.find((h) => h !== left) || hands[1];
    order = [{ h: left, mirror: false }, { h: right, mirror: false }];
  }

  order.forEach((slot, idx) => {
    if (!slot) return;
    const lm = slot.h.landmarks;
    const f = handFrame(lm);
    const mx = slot.mirror ? -1 : 1;
    const o = idx * 17;
    v[o] = lm[0].x * mx; // bilak holati (kadrda)
    v[o + 1] = lm[0].y;
    v[o + 2] = f.up.x * mx;
    v[o + 3] = f.up.y;
    v[o + 4] = f.nrm.x * mx;
    v[o + 5] = f.nrm.y;
    FINGERTIPS.forEach((tip, k) => {
      const d = sub(lm[tip], f.wrist);
      v[o + 6 + k * 2] = (dot(d, f.right) / f.s) * mx;
      v[o + 7 + k * 2] = dot(d, f.up) / f.s;
    });
    v[o + 16] = 1;
  });

  return v;
}

/* ============================================================
   MASOFALAR
   ============================================================ */

/** O'rtacha kvadratik og'ish — o'lchamdan qat'i nazar taqqoslanadi */
export function staticDistance(a, b) {
  let s = 0;
  let wsum = 0;
  for (let i = 0; i < STATIC_DIMS; i++) {
    const d = (a[i] - b[i]) * WEIGHTS[i];
    s += d * d;
    wsum += WEIGHTS[i];
  }
  return Math.sqrt(s / wsum);
}

function frameDistance(a, ao, b, bo) {
  let s = 0;
  for (let i = 0; i < SEQ_DIMS; i++) {
    const d = a[ao + i] - b[bo + i];
    s += d * d;
  }
  return Math.sqrt(s / SEQ_DIMS);
}

/** Dinamik vaqt bo'yicha moslash (Sakoe-Chiba yo'lagi bilan) */
export function dtwDistance(seqA, seqB, radius = 5) {
  const n = SEQ_FRAMES;
  const INF = Infinity;
  let prev = new Float64Array(n + 1).fill(INF);
  let cur = new Float64Array(n + 1).fill(INF);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(INF);
    const lo = Math.max(1, i - radius);
    const hi = Math.min(n, i + radius);
    for (let j = lo; j <= hi; j++) {
      const c = frameDistance(seqA, (i - 1) * SEQ_DIMS, seqB, (j - 1) * SEQ_DIMS);
      cur[j] = c + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
    prev[0] = INF;
  }
  return prev[n] / n;
}

/** Ixtiyoriy uzunlikdagi ketma-ketlikni SEQ_FRAMES ta kadrga keltirish */
export function resampleSeq(frames) {
  const out = new Float32Array(SEQ_FRAMES * SEQ_DIMS);
  if (frames.length === 0) return out;
  for (let i = 0; i < SEQ_FRAMES; i++) {
    const pos = (i * (frames.length - 1)) / (SEQ_FRAMES - 1 || 1);
    const i0 = Math.floor(pos);
    const i1 = Math.min(frames.length - 1, i0 + 1);
    const w = pos - i0;
    const f0 = frames[i0];
    const f1 = frames[i1];
    for (let d = 0; d < SEQ_DIMS; d++) {
      out[i * SEQ_DIMS + d] = f0[d] * (1 - w) + f1[d] * w;
    }
  }
  return out;
}

/* ============================================================
   TANIB OLUVCHI
   ============================================================ */

export class Recognizer {
  constructor() {
    this.gestures = []; // {id, text, kind, handCount, samples[], seqs[]}
    this.builtin = null; // BuiltinRecognizer — o'rgatilmagan bazaviy ishoralar
    this.opt = {
      threshold: 0.45, // qabul qilish chegarasi (kichik = qat'iy)
      seqThreshold: 0.55,
      confirmFrames: 7, // necha kadr barqaror tursa
      cooldownMs: 1200, // bir xil ishorani qayta qabul qilish oralig'i
      mirrorSingle: true,
      motionOn: 0.055, // harakat boshlanishi
      motionOff: 0.03, // harakat tugashi
      maxMotionMs: 2600, // harakat rejimida qotib qolmaslik uchun chegara
    };

    this._buf = []; // harakat yozuvi
    this._wristHist = [];
    this._energy = 0; // silliqlangan harakat quvvati
    this._moving = false;
    this._movingSince = 0;
    this._hasDynamic = false;
    this._cand = null;
    this._candCount = 0;
    this._missFrames = 0; // qo'l ko'rinmay qolgan kadrlar
    this._lastEmit = { id: null, at: 0 };
  }

  /* Qo'l bir-ikki kadrga yo'qolsa yoki noaniq tanilsa, yig'ilgan
     ishonchni butunlay yo'qotmaymiz. Yomon yorug'lik, qo'l titrashi va
     qisman to'silish juda keng tarqalgan — qat'iy nollash bunday
     holatlarda ishorani umuman qabul qildirmay qo'yadi. */
  static MISS_TOLERANCE = 4;

  setOptions(o) {
    Object.assign(this.opt, o || {});
  }

  setGestures(list) {
    this.gestures = (list || []).filter(
      (g) => (g.samples && g.samples.length) || (g.seqs && g.seqs.length)
    );
    // Harakatli ishora umuman bo'lmasa, harakat rejimiga kirish shart emas.
    // Bu qo'li titraydigan foydalanuvchilar uchun muhim: aks holda tizim
    // doimiy "harakat" holatida qolib, hech narsa tanimay qo'yadi.
    this._hasDynamic = this.gestures.some((g) => g.kind === 'dynamic');
    this.reset();
  }

  reset() {
    this._buf = [];
    this._wristHist = [];
    this._energy = 0;
    this._moving = false;
    this._movingSince = 0;
    this._cand = null;
    this._candCount = 0;
    this._missFrames = 0;
    if (this.builtin) this.builtin.reset();
  }

  setBuiltin(b) {
    this.builtin = b;
  }

  /** Tanish uchun hech narsa yo'qmi? Bazaviy ishoralar ham hisobga olinadi. */
  get isEmpty() {
    if (this.gestures.length) return false;
    return !(this.builtin && this.builtin.enabled);
  }

  /** Harakat quvvati — bilakning so'nggi kadrlardagi siljishi.
   *  Natija silliqlanadi (EMA), shunda bir lahzalik titrash
   *  butun tizimni harakat rejimiga o'tkazib yubormaydi. */
  _motionEnergy(hands) {
    if (!hands || !hands.length) {
      this._wristHist.length = 0;
      this._energy = 0;
      return 0;
    }
    const f = handFrame(hands[0].landmarks);
    const p = hands[0].landmarks[0];
    this._wristHist.push({ x: p.x, y: p.y, s: f.s });
    if (this._wristHist.length > 6) this._wristHist.shift();
    if (this._wristHist.length < 3) return this._energy;
    let sum = 0;
    for (let i = 1; i < this._wristHist.length; i++) {
      const a = this._wristHist[i - 1];
      const b = this._wristHist[i];
      sum += Math.hypot(b.x - a.x, b.y - a.y) / (b.s || 1e-6);
    }
    const raw = sum / (this._wristHist.length - 1);
    this._energy = this._energy * 0.6 + raw * 0.4;
    return this._energy;
  }

  /** Statik ishoralar ichidan eng yaqinini topish */
  matchStatic(vec, handCount) {
    let best = null;
    let second = Infinity;
    for (const g of this.gestures) {
      if (g.kind !== 'static') continue;
      if (g.handCount && handCount && g.handCount !== handCount) continue;
      let d = Infinity;
      for (const s of g.samples) {
        const dd = staticDistance(vec, s);
        if (dd < d) d = dd;
      }
      if (!best || d < best.distance) {
        if (best) second = best.distance;
        best = { gesture: g, distance: d };
      } else if (d < second) {
        second = d;
      }
    }
    if (!best) return null;
    best.margin = second === Infinity ? 1 : Math.max(0, second - best.distance);
    best.confidence = confidenceOf(best.distance, this.opt.threshold, best.margin);
    return best;
  }

  /** Harakatli ishoralar ichidan eng yaqinini topish */
  matchSeq(seq, handCount) {
    let best = null;
    let second = Infinity;
    for (const g of this.gestures) {
      if (g.kind !== 'dynamic') continue;
      if (g.handCount && handCount && g.handCount !== handCount) continue;
      let d = Infinity;
      for (const s of g.seqs) {
        const dd = dtwDistance(seq, s);
        if (dd < d) d = dd;
      }
      if (!best || d < best.distance) {
        if (best) second = best.distance;
        best = { gesture: g, distance: d };
      } else if (d < second) {
        second = d;
      }
    }
    if (!best) return null;
    best.margin = second === Infinity ? 1 : Math.max(0, second - best.distance);
    best.confidence = confidenceOf(best.distance, this.opt.seqThreshold, best.margin);
    return best;
  }

  /**
   * Har bir kadr uchun chaqiriladi.
   * @returns {{state:string, text?:string, gesture?:object, confidence?:number, distance?:number}}
   */
  push(hands, now) {
    const handCount = hands ? hands.length : 0;

    if (!handCount) {
      // qo'l yo'qoldi — agar harakat yozilayotgan bo'lsa, yakunlaymiz
      const res = this._finishMotion(0, now);
      this._moving = false;
      this._buf = [];
      // Qisqa yo'qolish (bir necha kadr) nomzodni bekor qilmaydi
      this._missFrames++;
      if (this._missFrames > Recognizer.MISS_TOLERANCE) {
        this._cand = null;
        this._candCount = 0;
      }
      return res || { state: 'nohand' };
    }
    this._missFrames = 0;

    const energy = this._motionEnergy(hands);
    const seqFrame = buildSeqFrame(hands, this.opt.mirrorSingle);

    /* --- harakat holatini kuzatish ---
       Faqat harakatli ishoralar mavjud bo'lsagina bu rejimga kiramiz. */
    if (this._hasDynamic) {
      if (!this._moving && energy > this.opt.motionOn) {
        this._moving = true;
        this._movingSince = now;
        this._buf = [];
        this._cand = null;
        this._candCount = 0;
      }

      if (this._moving) {
        this._buf.push(seqFrame);
        if (this._buf.length > 90) this._buf.shift();
        const tooLong = now - this._movingSince > this.opt.maxMotionMs;
        const settled = energy < this.opt.motionOff && this._buf.length >= 6;
        if (settled || tooLong) {
          const res = this._finishMotion(handCount, now);
          this._moving = false;
          this._buf = [];
          // qotib qolmaslik uchun quvvatni ham tushiramiz
          if (tooLong) this._energy = 0;
          if (res) return res;
        } else {
          return { state: 'moving' };
        }
      }
    }

    /* --- qimirlamaydigan ishora --- */
    const vec = buildStatic(hands, this.opt.mirrorSingle);
    if (!vec) return { state: 'nohand' };

    let m = this.matchStatic(vec, handCount);

    /* O'rgatilgan ishora topilmasa, bazaviy (geometrik) ishoralarga
       murojaat qilamiz. Tartib muhim: foydalanuvchi o'zi yozib olgan
       ishora doim ustun turadi — u o'z qo'liga moslangan. */
    if ((!m || m.distance > this.opt.threshold) && this.builtin) {
      const b = this.builtin.match(hands);
      if (b) {
        m = {
          gesture: {
            id: 'b_' + b.def.id,
            text: b.text,
            builtin: true,
            def: b.def,
          },
          distance: 0,
          confidence: b.confidence,
        };
      }
    }

    if (!m || m.distance > this.opt.threshold) {
      // Bitta noaniq kadr yig'ilgan ishonchni butunlay yo'qotmasin:
      // nolga tushirish o'rniga asta kamaytiramiz.
      this._candCount = Math.max(0, this._candCount - 1);
      if (this._candCount === 0) this._cand = null;
      return { state: 'unknown', distance: m ? m.distance : null };
    }

    if (this._cand === m.gesture.id) {
      this._candCount++;
    } else {
      this._cand = m.gesture.id;
      this._candCount = 1;
    }

    const need = this.opt.confirmFrames;
    if (this._candCount < need) {
      return {
        state: 'candidate',
        gesture: m.gesture,
        confidence: m.confidence,
        distance: m.distance,
        progress: this._candCount / need,
      };
    }

    if (!this._canEmit(m.gesture.id, now)) {
      return {
        state: 'cooldown',
        gesture: m.gesture,
        confidence: m.confidence,
        distance: m.distance,
      };
    }

    this._lastEmit = { id: m.gesture.id, at: now };
    this._candCount = 0;
    return {
      state: 'emit',
      gesture: m.gesture,
      text: m.gesture.text,
      confidence: m.confidence,
      distance: m.distance,
    };
  }

  _finishMotion(handCount, now) {
    if (!this._moving || this._buf.length < 6) return null;
    const seq = resampleSeq(this._buf);
    const m = this.matchSeq(seq, handCount || undefined);
    if (!m || m.distance > this.opt.seqThreshold) return null;
    if (!this._canEmit(m.gesture.id, now)) return null;
    this._lastEmit = { id: m.gesture.id, at: now };
    return {
      state: 'emit',
      gesture: m.gesture,
      text: m.gesture.text,
      confidence: m.confidence,
      distance: m.distance,
    };
  }

  _canEmit(id, now) {
    if (this._lastEmit.id !== id) return true;
    return now - this._lastEmit.at >= this.opt.cooldownMs;
  }

  /** Yangi ishora mavjudlariga o'xshab ketmayaptimi? (o'rgatish paytida ogohlantirish) */
  findConflict(samples, kind, handCount, excludeId) {
    if (!samples || !samples.length) return null;
    let best = null;
    for (const g of this.gestures) {
      if (g.id === excludeId) continue;
      if (g.kind !== kind) continue;
      if (g.handCount !== handCount) continue;
      let d = Infinity;
      if (kind === 'static') {
        for (const s of samples) {
          for (const o of g.samples) {
            const dd = staticDistance(s, o);
            if (dd < d) d = dd;
          }
        }
      } else {
        for (const s of samples) {
          for (const o of g.seqs) {
            const dd = dtwDistance(s, o);
            if (dd < d) d = dd;
          }
        }
      }
      if (!best || d < best.distance) best = { gesture: g, distance: d };
    }
    const lim = kind === 'static' ? this.opt.threshold : this.opt.seqThreshold;
    if (best && best.distance < lim * 0.65) return best;
    return null;
  }
}

function confidenceOf(distance, threshold, margin) {
  const base = Math.max(0, 1 - distance / threshold); // chegaraga yaqinlik
  const sep = Math.min(1, margin / (threshold * 0.5)); // raqiblardan ajralish
  return Math.max(0, Math.min(1, 0.65 * base + 0.35 * sep));
}

/* ============================================================
   O'RGATISH UCHUN YIG'UVCHI
   ============================================================ */

export class SampleCollector {
  /**
   * @param {'static'|'dynamic'} kind
   * @param {number} target  nechta namuna / takror kerak
   */
  constructor(kind, target) {
    this.kind = kind;
    this.target = target || (kind === 'static' ? 18 : 3);
    this.samples = []; // static: Float32Array[], dynamic: resampled seq[]
    this.current = []; // dynamic uchun joriy yozuv
    this.handCount = 0;
    this._lastAdd = 0;
  }

  get done() {
    return this.samples.length >= this.target;
  }

  get progress() {
    return Math.min(1, this.samples.length / this.target);
  }

  /** Statik rejim: har 90 ms da bitta namuna oladi */
  addStatic(hands, now, mirrorSingle) {
    if (!hands || !hands.length) return false;
    if (now - this._lastAdd < 90) return false;
    const v = buildStatic(hands, mirrorSingle);
    if (!v) return false;
    this.samples.push(v);
    this.handCount = Math.max(this.handCount, hands.length);
    this._lastAdd = now;
    return true;
  }

  /** Harakatli rejim: kadrlarni yig'adi */
  addFrame(hands, mirrorSingle) {
    if (!hands || !hands.length) return;
    this.current.push(buildSeqFrame(hands, mirrorSingle));
    this.handCount = Math.max(this.handCount, hands.length);
  }

  /** Bitta takror tugadi */
  endRepetition() {
    if (this.current.length >= 6) {
      this.samples.push(resampleSeq(this.current));
    }
    this.current = [];
  }
}

/* Saqlash uchun: Float32Array -> oddiy massiv (3 xona aniqlikda) */
export function packVec(v) {
  const out = new Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = Math.round(v[i] * 1000) / 1000;
  return out;
}

export function unpackVec(arr) {
  return Float32Array.from(arr);
}
