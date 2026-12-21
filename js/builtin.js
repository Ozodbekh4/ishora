/* ============================================================
   builtin.js — BAZAVIY ISHORALAR (o'rgatish shart emas)
   ------------------------------------------------------------
   NEGA NAMUNA EMAS, QOIDA?

   O'rgatilgan ishoralar KNN bilan ishlaydi: yozib olingan namunaga
   qanchalik o'xshashligi o'lchanadi. Bu aniq, lekin namuna kimning
   qo'lidan olingan bo'lsa, o'shanga moslashadi.

   Bazaviy ishoralar esa HAMMAGA ishlashi kerak. Shuning uchun ular
   namunaga emas, GEOMETRIK QOIDAGA asoslanadi:
     - har bir barmoq bukilganmi yoki to'g'rimi (bo'g'imdagi burchak)
     - bosh barmoq qayerga qaragan
     - barmoq uchlari bir-biriga qanchalik yaqin
     - kaft qaysi tomonga qaragan
   Bu o'lchovlar qo'lning kattaligiga, kameragacha masofaga va
   terining rangiga bog'liq emas — shuning uchun bola ham, katta
   odam ham bir xil natija oladi.

   CHEKLOV: qoida bilan faqat bir-biridan aniq farq qiladigan
   ishoralarni ajratish mumkin. Nozik farqli ishoralar (masalan
   ASL dagi M/N/S/T harflari) uchun o'rgatish rejimi kerak.
   ============================================================ */

/* ---------- geometriya ---------- */

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: (a.z || 0) - (b.z || 0) });
const len = (a) => Math.hypot(a.x, a.y, a.z || 0);
const dot = (a, b) => a.x * b.x + a.y * b.y + (a.z || 0) * (b.z || 0);
const cross = (a, b) => ({
  x: a.y * (b.z || 0) - (a.z || 0) * b.y,
  y: (a.z || 0) * b.x - a.x * (b.z || 0),
  z: a.x * b.y - a.y * b.x,
});
function unit(a) {
  const l = len(a) || 1e-6;
  return { x: a.x / l, y: a.y / l, z: (a.z || 0) / l };
}

/** Uch nuqta orasidagi burchak (gradusda), uchi b da */
function angleAt(b, a, c) {
  const u = sub(a, b);
  const v = sub(c, b);
  const d = dot(u, v) / ((len(u) || 1e-6) * (len(v) || 1e-6));
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
}

/* barmoq bo'g'imlari: [MCP, PIP, DIP, TIP] */
const FINGERS = [
  [1, 2, 3, 4], // bosh barmoq (CMC, MCP, IP, TIP)
  [5, 6, 7, 8], // ko'rsatkich
  [9, 10, 11, 12], // o'rta
  [13, 14, 15, 16], // nomsiz
  [17, 18, 19, 20], // jimjiloq
];

/**
 * Qo'lning o'lchangan belgilari.
 * Hamma masofa kaft o'lchamiga bo'linadi -> qo'l kattaligi ta'sir qilmaydi.
 */
export function handMetrics(lm) {
  const wrist = lm[0];
  const S = len(sub(lm[9], wrist)) || 1e-6; // kaft o'lchami
  const d = (a, b) => len(sub(lm[a], lm[b])) / S;

  // bo'g'imdagi burchaklar: to'g'ri barmoqda ~180, bukilganda ~70-100
  const bend = FINGERS.map((f) => angleAt(lm[f[1]], lm[f[0]], lm[f[3]]));

  // bosh barmoq uchun alohida: IP bo'g'imidagi burchak ishonchliroq
  bend[0] = angleAt(lm[3], lm[2], lm[4]);

  const ext = bend.map((a, i) => (i === 0 ? a > 150 : a > 145));
  const curled = bend.map((a, i) => (i === 0 ? a < 125 : a < 110));

  // bosh barmoq kaftdan uzoqlashganmi (yonga chiqqanmi)
  const thumbOut = d(4, 5) > 0.72 && d(4, 17) > 0.95;

  const up = unit(sub(lm[9], wrist)); // kaft yo'nalishi
  const side = sub(lm[5], lm[17]);
  const normal = unit(cross(up, side)); // kaft normali
  const thumbDir = unit(sub(lm[4], lm[2])); // bosh barmoq yo'nalishi
  const indexDir = unit(sub(lm[8], lm[5])); // ko'rsatkich barmoq yo'nalishi

  // qo'shni barmoq uchlari orasidagi o'rtacha masofa (yoyilganmi)
  const spread = (d(8, 12) + d(12, 16) + d(16, 20)) / 3;

  return {
    S,
    d,
    bend,
    ext,
    curled,
    thumbOut,
    up,
    normal,
    thumbDir,
    indexDir,
    spread,
    extCount: ext.filter(Boolean).length,
    fingersExt: ext.slice(1), // bosh barmoqsiz
    fingersExtCount: ext.slice(1).filter(Boolean).length,
    fingersCurledCount: curled.slice(1).filter(Boolean).length,
  };
}

/* ============================================================
   BAZAVIY ISHORALAR RO'YXATI
   text — standart ma'no, foydalanuvchi uni o'zgartira oladi.
   test(m, ctx) — 0 dan 1 gacha ishonch qaytaradi (0 = mos emas).
   ============================================================ */

export const BUILTINS = [
  {
    id: 'open_palm',
    icon: '\u{1F590}\uFE0F',
    name: 'Ochiq kaft',
    how: 'Barcha barmoqlar to\u02bbg\u02bbri va yoyilgan',
    steps: ['Kaftingizni kameraga qarating', 'Besh barmoqni ham to\'g\'ri yozing', 'Barmoqlarni biroz yoying'],
    text: 'Salom',
    hands: 1,
    test: (m) => {
      if (m.fingersExtCount < 4) return 0;
      if (!m.ext[0]) return 0; // bosh barmoq yopiq bo'lsa — "To'rt barmoq"
      return 0.95;
    },
  },
  {
    id: 'fist',
    icon: '\u270A',
    name: 'Musht',
    how: 'Barcha barmoqlar yopiq',
    steps: ['Barcha barmoqlarni yumib musht qiling', 'Bosh barmoqni barmoqlar ustiga qo\'ying', 'Mushtni kameraga qarating'],
    text: 'To\u02bbxtang',
    hands: 1,
    test: (m) => {
      if (m.fingersCurledCount < 4) return 0;
      if (m.ext[0] && m.thumbOut) return 0; // yonga chiqqan bosh barmoq
      // Bosh barmoq aniq tepaga yoki pastga qaragan bo'lsa, bu musht emas —
      // "ha" yoki "yo'q" ishorasi. Ular o'chirilgan bo'lsa ham musht
      // deb o'qilmasin, aks holda foydalanuvchi butunlay boshqa so'z oladi.
      if (m.ext[0] && Math.abs(m.thumbDir.y) > 0.5) return 0;
      return 0.9;
    },
  },
  {
    id: 'thumbs_up',
    icon: '\u{1F44D}',
    name: 'Bosh barmoq yuqoriga',
    how: 'Musht, bosh barmoq tepaga qaragan',
    steps: ['Musht qiling', 'Faqat bosh barmoqni chiqaring', 'Bosh barmoqni TEPAGA qarating'],
    text: 'Ha',
    hands: 1,
    test: (m) => {
      // Faqat bosh barmoq ochiq bo'lsin. Jimjiloq ham ochiq bo'lsa,
      // bu "qo'ng'iroq qiling" ishorasi — qo'l burilganda ikkisi
      // chalkashib ketardi.
      if (m.ext[1] || m.ext[2] || m.ext[3] || m.ext[4]) return 0;
      if (m.fingersCurledCount < 3) return 0;
      if (!m.ext[0]) return 0;
      // ekranda y pastga o'sadi, shuning uchun tepaga = manfiy y
      return m.thumbDir.y < -0.45 ? 0.95 : 0;
    },
  },
  {
    id: 'thumbs_down',
    icon: '\u{1F44E}',
    name: 'Bosh barmoq pastga',
    how: 'Musht, bosh barmoq pastga qaragan',
    steps: ['Musht qiling', 'Faqat bosh barmoqni chiqaring', 'Bosh barmoqni PASTGA qarating'],
    text: 'Yo\u02bbq',
    hands: 1,
    test: (m) => {
      if (m.ext[1] || m.ext[2] || m.ext[3] || m.ext[4]) return 0;
      if (m.fingersCurledCount < 3) return 0;
      if (!m.ext[0]) return 0;
      return m.thumbDir.y > 0.45 ? 0.95 : 0;
    },
  },
  {
    id: 'point',
    icon: '\u261D\uFE0F',
    name: 'Bitta barmoq',
    how: 'Faqat ko\u02bbrsatkich barmoq to\u02bbg\u02bbri',
    steps: ['Qolgan barmoqlarni yumib oling', 'Faqat ko\'rsatkich barmoqni to\'g\'ri tuting', 'Yuqoriga qarating'],
    text: 'Suv bering',
    hands: 1,
    test: (m) => {
      if (!m.ext[1]) return 0;
      if (m.ext[2] || m.ext[3] || m.ext[4]) return 0;
      if (m.ext[0]) return 0; // bosh barmoq ham ochiq bo'lsa — "L shakli"
      if (m.indexDir.y > 0.35) return 0; // pastga qaragan bo'lsa — "Barmoq pastga"
      return 0.92;
    },
  },
  {
    id: 'peace',
    icon: '\u270C\uFE0F',
    name: 'Ikki barmoq',
    how: 'Ko\u02bbrsatkich va o\u02bbrta barmoq to\u02bbg\u02bbri, yoyilgan',
    steps: ['Ko\'rsatkich va o\'rta barmoqni to\'g\'ri tuting', 'Qolganini yumib oling', 'Ikki barmoqni V shaklida yoying'],
    text: 'Ovqat bering',
    hands: 1,
    test: (m) => {
      if (!(m.ext[1] && m.ext[2])) return 0;
      if (m.ext[3] || m.ext[4]) return 0;
      return m.d(8, 12) > 0.3 ? 0.93 : 0.7;
    },
  },
  {
    id: 'three',
    icon: '\u{1F91A}',
    name: 'Uch barmoq',
    how: 'Ko\u02bbrsatkich, o\u02bbrta va nomsiz barmoq to\u02bbg\u02bbri',
    steps: ['Ko\'rsatkich, o\'rta va nomsiz barmoqni to\'g\'ri tuting', 'Jimjiloqni yumib oling', 'Bosh barmoqni kaftga bosing'],
    text: 'Hojatxonaga olib boring',
    hands: 1,
    test: (m) => {
      if (!(m.ext[1] && m.ext[2] && m.ext[3])) return 0;
      if (m.ext[4]) return 0;
      return 0.9;
    },
  },
  {
    id: 'ok_ring',
    icon: '\u{1F44C}',
    name: 'Halqa',
    how: 'Bosh barmoq va ko\u02bbrsatkich uchi birlashgan, qolgani to\u02bbg\u02bbri',
    steps: ['Bosh barmoq va ko\'rsatkich uchini tegizing — halqa hosil bo\'ladi', 'Qolgan uch barmoqni to\'g\'ri yozing', 'Halqani kameraga ko\'rsating'],
    text: 'Yaxshiman',
    hands: 1,
    test: (m) => {
      if (m.d(4, 8) > 0.38) return 0;
      if (!(m.ext[2] && m.ext[3])) return 0;
      return 0.9;
    },
  },
  {
    id: 'call_me',
    icon: '\u{1F919}',
    name: 'Bosh barmoq + jimjiloq',
    how: 'Faqat bosh barmoq va jimjiloq ochiq',
    steps: ['Musht qiling', 'Bosh barmoq va jimjiloqni chiqaring', 'Qolgan uch barmoq yumuq tursin'],
    text: 'Qo\u02bbng\u02bbiroq qiling',
    hands: 1,
    test: (m) => {
      if (!m.ext[0]) return 0;
      if (m.curled[4]) return 0; // jimjiloq bukilmagan bo'lsin
      if (m.bend[4] < 135) return 0;
      if (m.ext[1] || m.ext[2] || m.ext[3]) return 0;
      if (m.curled[1] + m.curled[2] + m.curled[3] < 2) return 0;
      return 0.92;
    },
  },

  {
    id: 'four',
    icon: '4\uFE0F\u20E3',
    name: 'To\u02bbrt barmoq',
    how: 'To\u02bbrt barmoq to\u02bbg\u02bbri, bosh barmoq kaftga bosilgan',
    steps: ["To'rt barmoqni to'g'ri yozing", "Bosh barmoqni kaftingizga bosing", "Kameraga qarating"],
    text: 'Dori bering',
    hands: 1,
    test: (m) => {
      if (m.fingersExtCount < 4) return 0;
      if (m.ext[0]) return 0;
      return 0.9;
    },
  },
  {
    id: 'horns',
    icon: '\u{1F918}',
    name: 'Ko\u02bbrsatkich va jimjiloq',
    how: 'Ko\u02bbrsatkich bilan jimjiloq ochiq, o\u02bbrtadagilari yopiq',
    steps: ["Ko'rsatkich va jimjiloqni chiqaring", "O'rta va nomsiz barmoqni yumib oling", "Bosh barmoqni kaftga bosing"],
    text: 'Og\u02bbriyapti',
    hands: 1,
    test: (m) => {
      if (!(m.ext[1] && m.ext[4])) return 0;
      if (m.ext[2] || m.ext[3]) return 0;
      if (m.ext[0]) return 0;
      return 0.92;
    },
  },
  {
    id: 'l_shape',
    icon: '',
    name: 'L shakli',
    how: 'Bosh barmoq va ko\u02bbrsatkich to\u02bbg\u02bbri burchak hosil qiladi',
    steps: ["Ko'rsatkich barmoqni tepaga tuting", "Bosh barmoqni yonga chiqaring", "Qolgan uch barmoq yumuq tursin"],
    text: 'Shifokor chaqiring',
    hands: 1,
    test: (m) => {
      if (!(m.ext[0] && m.ext[1])) return 0;
      if (m.ext[2] || m.ext[3] || m.ext[4]) return 0;
      if (m.d(4, 8) < 0.75) return 0; // uchlari uzoq bo'lsin (halqa emas)
      return 0.9;
    },
  },
  {
    id: 'pinky',
    icon: '',
    name: 'Faqat jimjiloq',
    how: 'Faqat jimjiloq ochiq',
    steps: ["Musht qiling", "Faqat jimjiloqni chiqaring", "Bosh barmoq yopiq tursin"],
    text: 'Sovqotdim',
    hands: 1,
    test: (m) => {
      if (!m.ext[4]) return 0;
      if (m.ext[1] || m.ext[2] || m.ext[3] || m.ext[0]) return 0;
      return 0.9;
    },
  },
  {
    id: 'point_down',
    icon: '\u{1F447}',
    name: 'Barmoq pastga',
    how: 'Ko\u02bbrsatkich barmoq pastga qaragan',
    steps: ["Qolgan barmoqlarni yumib oling", "Ko'rsatkich barmoqni chiqaring", "Uni PASTGA qarating"],
    text: 'Shu yerim og\u02bbriyapti',
    hands: 1,
    test: (m) => {
      if (!m.ext[1]) return 0;
      if (m.ext[2] || m.ext[3] || m.ext[4]) return 0;
      return m.indexDir.y > 0.5 ? 0.92 : 0;
    },
  },
  {
    id: 'two_fists',
    icon: '\u{1F44A}',
    name: 'Ikki musht',
    how: 'Ikkala qo\u02bbl ham musht',
    steps: ["Ikkala qo'lni ham musht qiling", "Ikkalasini kameraga ko'rsating"],
    text: 'Charchadim',
    hands: 2,
    test: (m, ctx) => {
      if (!ctx.second) return 0;
      return m.fingersCurledCount >= 4 && ctx.second.fingersCurledCount >= 4 ? 0.93 : 0;
    },
  },
  {
    id: 'palm_fist',
    icon: '\u{1F91D}',
    name: 'Kaft va musht',
    how: 'Bir qo\u02bbl ochiq, ikkinchisi musht',
    steps: ["Bir qo'lni oching", "Ikkinchisini musht qiling", "Ikkalasini yonma-yon tuting"],
    text: 'Yordam kerak',
    hands: 2,
    test: (m, ctx) => {
      if (!ctx.second) return 0;
      const a = m.fingersExtCount >= 4 && ctx.second.fingersCurledCount >= 4;
      const b = ctx.second.fingersExtCount >= 4 && m.fingersCurledCount >= 4;
      return a || b ? 0.92 : 0;
    },
  },
  {
    id: 'two_palms',
    icon: '\u{1F64C}',
    name: 'Ikki ochiq kaft',
    how: 'Ikkala qo\u02bbl ochiq va kameraga qaragan',
    steps: ['IKKALA qo\'lni ko\'taring', 'Ikkala kaftni ham oching', 'Ikkalasi kameraga ko\'rinib tursin'],
    text: 'Yordam bering!',
    hands: 2,
    test: (m, ctx) => {
      if (!ctx.second) return 0;
      const ok1 = m.fingersExtCount >= 4;
      const ok2 = ctx.second.fingersExtCount >= 4;
      return ok1 && ok2 ? 0.95 : 0;
    },
  },
  {
    id: 'wave',
    icon: '\u{1F44B}',
    name: 'Kaftni silkitish',
    how: 'Ochiq kaftni o\u02bbngga-chapga silkitish',
    steps: ['Kaftingizni oching', 'Kameraga qarating', 'O\'ngga-chapga silkiting — kamida ikki marta'],
    text: 'Xayr',
    hands: 1,
    dynamic: true,
    test: (m, ctx) => {
      if (m.fingersExtCount < 4) return 0;
      return ctx.waving ? 0.9 : 0;
    },
  },
];

/* ============================================================
   TANIB OLUVCHI
   ============================================================ */

export class BuiltinRecognizer {
  constructor() {
    this.map = {}; // {id: {text, enabled}}
    this.enabled = true;
    this._xs = []; // bilakning gorizontal tarixi (silkitishni aniqlash)
  }

  /** Foydalanuvchi o'zgartirgan ma'nolarni qo'llash */
  setMap(map) {
    this.map = map || {};
  }

  meaningOf(def) {
    const m = this.map[def.id];
    return m && m.text ? m.text : def.text;
  }

  isOn(def) {
    const m = this.map[def.id];
    return m ? m.enabled !== false : true;
  }

  reset() {
    this._xs = [];
  }

  /** Kaft o'ngga-chapga silkitilyaptimi? Yo'nalish kamida 2 marta almashsa. */
  _updateWave(lm) {
    const wrist = lm[0];
    const S = len(sub(lm[9], wrist)) || 1e-6;
    this._xs.push(wrist.x / S);
    if (this._xs.length > 14) this._xs.shift();
    if (this._xs.length < 8) return false;

    let flips = 0;
    let amp = 0;
    let prevDir = 0;
    for (let i = 1; i < this._xs.length; i++) {
      const dx = this._xs[i] - this._xs[i - 1];
      amp += Math.abs(dx);
      const dir = dx > 0.012 ? 1 : dx < -0.012 ? -1 : 0;
      if (dir && prevDir && dir !== prevDir) flips++;
      if (dir) prevDir = dir;
    }
    return flips >= 2 && amp > 0.5;
  }

  /**
   * @param {Array} hands [{landmarks, label}]
   * @returns {{def, text, confidence}|null}
   */
  match(hands) {
    if (!this.enabled || !hands || !hands.length) {
      this._xs.length = 0;
      return null;
    }

    const m1 = handMetrics(hands[0].landmarks);
    const m2 = hands.length > 1 ? handMetrics(hands[1].landmarks) : null;
    const waving = this._updateWave(hands[0].landmarks);
    const ctx = { second: m2, waving, handCount: hands.length };

    let best = null;
    for (const def of BUILTINS) {
      if (!this.isOn(def)) continue;
      if (def.hands === 2 && hands.length < 2) continue;
      if (def.hands === 1 && hands.length > 1 && def.id !== 'wave') continue;
      let score = 0;
      try {
        score = def.test(m1, ctx) || 0;
      } catch (e) {
        score = 0;
      }
      if (score > 0 && (!best || score > best.confidence)) {
        best = { def, text: this.meaningOf(def), confidence: score };
      }
    }
    return best;
  }
}

/** Sozlamalarda saqlash uchun standart jadval */
export function defaultMap() {
  const out = {};
  for (const b of BUILTINS) out[b.id] = { text: b.text, enabled: true };
  return out;
}
