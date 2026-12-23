/* ============================================================
   lugatnet.js — katta lug'at (1454 xil so'z) uchun ishora belgilari
   ------------------------------------------------------------
   Model imo-ishora.uz videolaridan o'rgatilgan: har so'zga 1-2 ta
   qisqa yozuv, bir necha surdotarjimon. Shuning uchun u "aniq shu so'z"
   deyishdan ko'ra "shulardan biri" deyishga yaraydi: javob doim
   5 ta variant bilan qaytariladi.

   Bu yerdagi hisob Python'dagi o'rgatish kodi bilan aynan bir xil
   bo'lishi shart; o'zgartirilsa, model ham qayta o'rgatiladi.
   Birlik: yelkalar orasidagi masofa = 1, markaz = yelkalar o'rtasi.
   ============================================================ */

export const STEPS = 20;
export const DIM = 90;
const LOW = 0.85; // bundan pastdagi qo'l "tinch turibdi" hisoblanadi
const NEAR_MS = 400;

/** Holistic natijasidan kerakli nuqtalar. hands: [chap, o'ng] */
export function takeFrame(res, aspect) {
  const pt = (p) => [p.x * aspect, p.y];
  const pose = res.poseLandmarks;
  const hand = (h) => (h ? h.map(pt) : null);
  return {
    sh: pose ? [pt(pose[11]), pt(pose[12])] : null,
    hands: [hand(res.leftHandLandmarks), hand(res.rightHandLandmarks)],
  };
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Kadrda ko'tarilgan qo'l bormi (tizzada/qorinda turgani hisobga olinmaydi) */
export function isRaised(f) {
  if (!f.sh) return false;
  const oy = (f.sh[0][1] + f.sh[1][1]) / 2;
  const w = dist(f.sh[0], f.sh[1]) + 1e-6;
  return f.hands.some((h) => h && ((h[0][1] + h[9][1]) / 2 - oy) / w < LOW);
}

/** items: [{t, v: takeFrame()}] -> Float32Array(DIM*STEPS) yoki null */
export function featurize(items) {
  const withPose = items.filter((f) => f.v.sh);
  if (!withPose.length) return null;
  const med = (i, j) => median(withPose.map((f) => f.v.sh[i][j]));
  const A = [med(0, 0), med(0, 1)];
  const B = [med(1, 0), med(1, 1)];
  const o = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const w = dist(A, B) + 1e-6;

  const raised = (f) => f.v.hands.some((h) => h && ((h[0][1] + h[9][1]) / 2 - o[1]) / w < LOW);
  const first = items.findIndex(raised);
  if (first < 0) return null;
  let last = items.length - 1;
  while (!raised(items[last])) last--;
  const seq = items.slice(first, last + 1);
  if (seq.length < 4) return null;

  const n = seq.length;
  const t0 = seq[0].t;
  const span = seq[n - 1].t - t0 || 1;

  const sides = [0, 1].map((k) => {
    const idx = [];
    seq.forEach((f, i) => f.v.hands[k] && idx.push(i));
    if (idx.length < 3) return null;
    let c = 0;
    return seq.map((f) => {
      while (c < idx.length - 1 && seq[idx[c + 1]].t <= f.t) c++;
      const a = seq[idx[c]];
      const b = seq[idx[Math.min(c + 1, idx.length - 1)]];
      let u = b.t > a.t ? (f.t - a.t) / (b.t - a.t) : 0;
      u = Math.min(1, Math.max(0, u));
      const h = a.v.hands[k].map((p, j) => [
        p[0] + (b.v.hands[k][j][0] - p[0]) * u,
        p[1] + (b.v.hands[k][j][1] - p[1]) * u,
      ]);
      const pos = [((h[0][0] + h[9][0]) / 2 - o[0]) / w, ((h[0][1] + h[9][1]) / 2 - o[1]) / w];
      const size = Math.max(dist(h[5], h[0]), dist(h[9], h[0]), dist(h[17], h[0])) + 1e-6;
      const shape = [];
      for (let j = 1; j < 21; j++) shape.push((h[j][0] - h[0][0]) / size, (h[j][1] - h[0][1]) / size);
      const near = Math.min(Math.abs(f.t - a.t), Math.abs(f.t - b.t)) <= NEAR_MS;
      return { pos, shape, v: near && pos[1] <= LOW ? 1 : 0 };
    });
  });

  // vaqt bo'yicha bir tekis 20 nuqta
  const P = [];
  let j = 0;
  for (let i = 0; i < STEPS; i++) {
    const want = t0 + (span * i) / (STEPS - 1);
    while (j < n - 2 && seq[j + 1].t < want) j++;
    const u = Math.min(1, Math.max(0, (want - seq[j].t) / (seq[j + 1].t - seq[j].t || 1)));
    P.push(
      sides.map((s) => {
        if (!s) return { pos: [0, 0], shape: new Array(40).fill(0), v: 0 };
        const mix = (x, y) => x.map((q, z) => q + (y[z] - q) * u);
        const v = s[j].v + (s[j + 1].v - s[j].v) * u > 0.5 ? 1 : 0;
        return { pos: mix(s[j].pos, s[j + 1].pos), shape: mix(s[j].shape, s[j + 1].shape), v };
      })
    );
  }

  // Faqat chap qo'l bilan ko'rsatilsa (chapaqay yoki o'ng qo'li ishlamaydigan
  // odam) — oynadagidek o'ng qo'lga aylantiramiz: lug'atda bir qo'lli ishoralar o'ng qo'lda.
  if (P.every((p) => !p[1].v) && P.some((p) => p[0].v)) {
    for (const p of P) {
      const m = (a) => a.map((q, z) => (z % 2 ? q : -q));
      const l = { pos: m(p[0].pos), shape: m(p[0].shape), v: p[0].v };
      p[0] = { pos: [0, 0], shape: new Array(40).fill(0), v: 0 };
      p[1] = l;
    }
  }

  const x = new Float32Array(DIM * STEPS);
  const put = (c, i, val) => (x[c * STEPS + i] = val);
  for (let i = 0; i < STEPS; i++) {
    for (let k = 0; k < 2; k++) {
      const h = P[i][k];
      const q = i ? P[i - 1][k] : null;
      for (let z = 0; z < 2; z++) {
        put(k * 2 + z, i, h.pos[z] * h.v);
        if (q && q.v && h.v) put(86 + k * 2 + z, i, (h.pos[z] - q.pos[z]) * 4);
      }
      for (let z = 0; z < 40; z++) put(4 + k * 40 + z, i, h.shape[z] * h.v);
      put(84 + k, i, h.v);
    }
  }
  return x;
}
