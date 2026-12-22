/* ============================================================
   builtin.js — BAZAVIY ISHORALAR (o'rgatish shart emas)
   ------------------------------------------------------------
   USUL: IMZO (signature) BO'YICHA MOSLASHTIRISH

   Oldingi yondashuvda har bir ishora uchun alohida shart yozilardi.
   Bu ikki sababga ko'ra yomon edi: sekin, va shartlar bir-biri bilan
   chalkashardi (masalan "musht + bosh barmoq tepaga" ham "musht"ga,
   ham "bosh barmoq"ga tushardi).

   Endi har bir qo'l holati bitta IMZOga aylantiriladi:

       qaysi barmoqlar ochiq  +  qo'l qayerga qaragan
       masalan:  01000-up  =  faqat ko'rsatkich, tepaga

   Imzo jadvaldan qidiriladi. Shu sababli CHALKASHUV BO'LMAYDI:
   bitta holat faqat bitta ishoraga to'g'ri keladi. Yangi ishora
   qo'shish ham oson — jadvalga bitta qator qo'shiladi.

   Barmoq tartibi: bosh barmoq, ko'rsatkich, o'rta, nomsiz, jimjiloq.
   Yo'nalish: up (tepaga), down (pastga), side (yonga).

   CHEKLOV: qoida bilan faqat bir-biridan aniq farq qiladigan
   holatlarni ajratish mumkin. Nozik farqlar uchun o'rgatish rejimi.
   ============================================================ */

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
function angleAt(b, a, c) {
  const u = sub(a, b);
  const v = sub(c, b);
  const d = dot(u, v) / ((len(u) || 1e-6) * (len(v) || 1e-6));
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
}

const FINGERS = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [17, 18, 19, 20],
];

/** Qo'lning o'lchangan belgilari. Masofalar kaft o'lchamiga bo'linadi,
 *  shuning uchun qo'l kattaligi va kameragacha masofa ta'sir qilmaydi. */
export function handMetrics(lm) {
  const wrist = lm[0];
  const S = len(sub(lm[9], wrist)) || 1e-6;
  const d = (a, b) => len(sub(lm[a], lm[b])) / S;

  const bend = FINGERS.map((f) => angleAt(lm[f[1]], lm[f[0]], lm[f[3]]));
  bend[0] = angleAt(lm[3], lm[2], lm[4]);

  const ext = bend.map((a, i) => (i === 0 ? a > 150 : a > 145));
  const curled = bend.map((a, i) => (i === 0 ? a < 125 : a < 110));

  const up = unit(sub(lm[9], wrist));
  const side = sub(lm[5], lm[17]);
  let nrm = cross(up, side);
  if (len(nrm) < 1e-6) nrm = { x: 0, y: 0, z: 1 };
  const normal = unit(nrm);
  const thumbDir = unit(sub(lm[4], lm[2]));
  const fingerDirs = [
    thumbDir,
    unit(sub(lm[8], lm[5])),
    unit(sub(lm[12], lm[9])),
    unit(sub(lm[16], lm[13])),
    unit(sub(lm[20], lm[17])),
  ];
  const spread = (d(8, 12) + d(12, 16) + d(16, 20)) / 3;

  return {
    S, d, bend, ext, curled, up, normal, thumbDir, fingerDirs, spread,
    pattern: ext.map((e) => (e ? 1 : 0)).join(''),
    fingersExtCount: ext.slice(1).filter(Boolean).length,
    fingersCurledCount: curled.slice(1).filter(Boolean).length,
    ringClosed: d(4, 8) < 0.38, // bosh barmoq va ko'rsatkich uchi tegib turibdi
  };
}

/** Qo'l qayerga qaragan: ochiq barmoqlardan birinchisi bo'yicha,
 *  ochiq barmoq bo'lmasa kaftning o'z yo'nalishi bo'yicha. */
function orientationOf(m) {
  let v = m.up;
  for (let i = 1; i < 5; i++) {
    if (m.ext[i]) {
      v = m.fingerDirs[i];
      break;
    }
  }
  if (m.pattern === '10000') v = m.thumbDir;
  if (v.y < -0.45) return 'up';
  if (v.y > 0.45) return 'down';
  return 'side';
}

/** To'liq imzo: "barmoqlar-yo'nalish" */
export function signatureOf(m) {
  return m.pattern + '-' + orientationOf(m);
}

/* Qo'l holati ANIQ bo'lishi sharti.

   Imzo usuli har bir barmoqni "ochiq" yoki "yopiq" deb hisoblaydi.
   Lekin bo'sh osilgan qo'lda barmoqlar yarim bukilgan bo'ladi — ular
   chegaraga yaqin turadi va tasodifan biror imzoga tushib qoladi.
   Natijada odam hech narsa demaganda ilova so'z aytib yuboradi.
   Gapira olmaydigan odam uchun bu eng xavfli xato.

   Shuning uchun: har bir barmoq ANIQ ochiq yoki ANIQ yopiq bo'lishi
   kerak. Oraliq holatda ishora qabul qilinmaydi. */
export function isDefinite(m) {
  // Bosh barmoq hisobga olinmaydi: u deyarli doim oraliq holatda
  // bo'ladi (kaftga bosilganda ham to'liq bukilmaydi). To'rt barmoq
  // aniq bo'lsa, holat ishonchli deb qabul qilinadi.
  for (let i = 1; i < 5; i++) {
    if (!m.ext[i] && !m.curled[i]) return false;
  }
  return true;
}

/* ============================================================
   ISHORALAR JADVALI
   sig  — imzo (barmoqlar-yo'nalish)
   on   — boshlang'ich holatda yoqilganmi. O'xshash yoki noqulay
          ishoralar o'chirilgan holda keladi: foydalanuvchi o'ziga
          keraklisini yoqadi. Hamma ishora birdan yoqilsa, xato
          tanish ehtimoli oshadi.
   ============================================================ */

const F = (p) => p.split('').map(Number);

export const BUILTINS = [
  /* ---------- bir qo'l: ochiq kaft ---------- */
  { id: 'open_up', sig: '11111-up', icon: '\u{1F590}\uFE0F', name: 'Ochiq kaft, tepaga',
    steps: ['Barcha barmoqlarni to\u02bbg\u02bbri yozing', 'Kaftni kameraga qarating', 'Barmoqlar tepaga qarasin'],
    text: 'Salom', on: true },
  { id: 'open_side', sig: '11111-side', icon: '\u{1F44B}', name: 'Ochiq kaft, yonga',
    steps: ['Barmoqlarni to\u02bbg\u02bbri yozing', 'Qo\u02bblni yonboshlatib tuting'],
    text: 'Xayr', on: true },
  { id: 'open_down', sig: '11111-down', icon: '\u{1F91A}', name: 'Ochiq kaft, pastga',
    steps: ['Barmoqlarni to\u02bbg\u02bbri yozing', 'Barmoqlar pastga qarasin'],
    text: 'Pastga qo\u02bbying', on: false },
  { id: 'four_up', sig: '01111-up', icon: '4\uFE0F\u20E3', name: 'To\u02bbrt barmoq',
    steps: ['To\u02bbrt barmoqni to\u02bbg\u02bbri yozing', 'Bosh barmoqni kaftga bosing'],
    text: 'Dori bering', on: true },
  { id: 'four_down', sig: '01111-down', icon: '\u{1F44E}', name: 'To\u02bbrt barmoq, pastga',
    steps: ['To\u02bbrt barmoqni yozing', 'Bosh barmoqni kaftga bosing', 'Pastga qarating'],
    text: 'Yetarli, to\u02bbxtating', on: false },

  /* ---------- musht ---------- */
  { id: 'fist_up', sig: '00000-up', icon: '\u270A', name: 'Musht',
    steps: ['Barcha barmoqlarni yuming', 'Bosh barmoqni barmoqlar ustiga qo\u02bbying', 'Mushtni kameraga qarating'],
    text: 'To\u02bbxtang', on: true },
  { id: 'fist_side', sig: '00000-side', icon: '\u{1F44A}', name: 'Musht, yonga',
    steps: ['Musht qiling', 'Qo\u02bblni yonboshlatib tuting'],
    text: 'Kutib turing', on: false },

  /* ---------- bosh barmoq ---------- */
  { id: 'thumb_up', sig: '10000-up', icon: '\u{1F44D}', name: 'Bosh barmoq tepaga',
    steps: ['Musht qiling', 'Faqat bosh barmoqni chiqaring', 'TEPAGA qarating'],
    text: 'Ha', on: true },
  { id: 'thumb_down', sig: '10000-down', icon: '\u{1F44E}', name: 'Bosh barmoq pastga',
    steps: ['Musht qiling', 'Faqat bosh barmoqni chiqaring', 'PASTGA qarating'],
    text: 'Yo\u02bbq', on: true },
  { id: 'thumb_side', sig: '10000-side', icon: '\u{1F919}', name: 'Bosh barmoq yonga',
    steps: ['Musht qiling', 'Bosh barmoqni YONGA cho\u02bbzing'],
    text: 'Bilmayman', on: true },

  /* ---------- ko'rsatkich ---------- */
  { id: 'index_up', sig: '01000-up', icon: '\u261D\uFE0F', name: 'Bitta barmoq, tepaga',
    steps: ['Qolgan barmoqlarni yuming', 'Ko\u02bbrsatkich barmoqni tepaga tuting'],
    text: 'Suv bering', on: true },
  { id: 'index_down', sig: '01000-down', icon: '\u{1F447}', name: 'Barmoq pastga',
    steps: ['Qolgan barmoqlarni yuming', 'Ko\u02bbrsatkichni PASTGA qarating'],
    text: 'Shu yerim og\u02bbriyapti', on: true },
  { id: 'index_side', sig: '01000-side', icon: '\u{1F449}', name: 'Barmoq yonga',
    steps: ['Qolgan barmoqlarni yuming', 'Ko\u02bbrsatkichni YONGA qarating'],
    text: 'U yoqqa', on: true },

  /* ---------- jimjiloq ---------- */
  { id: 'pinky_up', sig: '00001-up', icon: '', name: 'Faqat jimjiloq',
    steps: ['Musht qiling', 'Faqat jimjiloqni chiqaring', 'Tepaga qarating'],
    text: 'Sovqotdim', on: true },
  { id: 'pinky_down', sig: '00001-down', icon: '', name: 'Jimjiloq pastga',
    steps: ['Musht qiling', 'Jimjiloqni chiqarib pastga qarating'],
    text: 'Kichik hojat', on: false },

  /* ---------- ikki barmoq ---------- */
  { id: 'two_up', sig: '01100-up', icon: '\u270C\uFE0F', name: 'Ikki barmoq, tepaga',
    steps: ['Ko\u02bbrsatkich va o\u02bbrta barmoqni yozing', 'Qolganini yuming', 'Tepaga qarating'],
    text: 'Ovqat bering', on: true },
  { id: 'two_down', sig: '01100-down', icon: '', name: 'Ikki barmoq, pastga',
    steps: ['Ko\u02bbrsatkich va o\u02bbrta barmoqni yozing', 'Pastga qarating'],
    text: 'O\u02bbtirmoqchiman', on: false },
  { id: 'two_side', sig: '01100-side', icon: '', name: 'Ikki barmoq, yonga',
    steps: ['Ko\u02bbrsatkich va o\u02bbrta barmoqni yozing', 'Yonga qarating'],
    text: 'Yurmoqchiman', on: false },

  /* ---------- uch barmoq ---------- */
  { id: 'three_up', sig: '01110-up', icon: '\u{1F91A}', name: 'Uch barmoq',
    steps: ['Ko\u02bbrsatkich, o\u02bbrta va nomsiz barmoqni yozing', 'Jimjiloqni yuming', 'Bosh barmoqni kaftga bosing'],
    text: 'Hojatxonaga olib boring', on: true },

  /* ---------- bosh barmoq + boshqa ---------- */
  { id: 'l_up', sig: '11000-up', icon: '', name: 'L shakli',
    steps: ['Ko\u02bbrsatkichni tepaga tuting', 'Bosh barmoqni yonga chiqaring', 'Qolgani yopiq tursin'],
    text: 'Shifokor chaqiring', on: true },
  { id: 'l_side', sig: '11000-side', icon: '', name: 'L shakli, yonga',
    steps: ['Bosh barmoq va ko\u02bbrsatkichni oching', 'Qo\u02bblni yonboshlatib tuting'],
    text: 'Telefon kerak', on: false },
  { id: 'call_up', sig: '10001-up', icon: '\u{1F919}', name: 'Bosh barmoq + jimjiloq',
    steps: ['Musht qiling', 'Bosh barmoq va jimjiloqni chiqaring'],
    text: 'Qo\u02bbng\u02bbiroq qiling', on: true },
  { id: 'call_side', sig: '10001-side', icon: '', name: 'Bosh barmoq + jimjiloq, yonga',
    steps: ['Bosh barmoq va jimjiloqni chiqaring', 'Qo\u02bblni yonboshlatib tuting'],
    text: 'Oilamni chaqiring', on: false },
  { id: 'three_t_up', sig: '11100-up', icon: '', name: 'Bosh barmoq + ikki barmoq',
    steps: ['Bosh barmoq, ko\u02bbrsatkich va o\u02bbrta barmoqni oching', 'Nomsiz va jimjiloqni yuming'],
    text: 'Uxlamoqchiman', on: true },

  /* ---------- ko'rsatkich + jimjiloq ---------- */
  { id: 'horns_up', sig: '01001-up', icon: '\u{1F918}', name: 'Ko\u02bbrsatkich + jimjiloq',
    steps: ['Ko\u02bbrsatkich va jimjiloqni chiqaring', 'O\u02bbrta va nomsiz barmoqni yuming'],
    text: 'Og\u02bbriyapti', on: true },
  { id: 'horns_down', sig: '01001-down', icon: '', name: 'Ko\u02bbrsatkich + jimjiloq, pastga',
    steps: ['Ko\u02bbrsatkich va jimjiloqni chiqaring', 'Pastga qarating'],
    text: 'Yomonman', on: false },

  /* ---------- halqa (alohida tekshiruv) ---------- */
  { id: 'ring_up', special: 'ring', icon: '\u{1F44C}', name: 'Halqa',
    steps: ['Bosh barmoq va ko\u02bbrsatkich uchini tegizing', 'Qolgan uch barmoqni yozing'],
    text: 'Yaxshiman', on: true },

  /* ---------- ikki qo'l ---------- */
  { id: 'two_palms', pair: ['11111', '11111'], icon: '\u{1F64C}', name: 'Ikki ochiq kaft',
    steps: ['Ikkala qo\u02bblni ko\u02bbtaring', 'Ikkala kaftni oching'],
    text: 'Yordam bering!', on: true },
  { id: 'two_fists', pair: ['00000', '00000'], icon: '\u{1F44A}', name: 'Ikki musht',
    steps: ['Ikkala qo\u02bblni ham musht qiling'],
    text: 'Charchadim', on: true },
  { id: 'palm_fist', pair: ['11111', '00000'], icon: '\u{1F91D}', name: 'Kaft va musht',
    steps: ['Bir qo\u02bblni oching', 'Ikkinchisini musht qiling'],
    text: 'Yordam kerak', on: true },
  { id: 'two_index', pair: ['01000', '01000'], icon: '\u{1F449}', name: 'Ikki ko\u02bbrsatkich',
    steps: ['Ikkala qo\u02bblda ham faqat ko\u02bbrsatkich barmoq ochiq bo\u02bblsin'],
    text: 'Tushunmadim', on: true },
  { id: 'two_v', pair: ['01100', '01100'], icon: '\u270C\uFE0F', name: 'Ikki qo\u02bblda V',
    steps: ['Ikkala qo\u02bblda ham ko\u02bbrsatkich va o\u02bbrta barmoqni oching'],
    text: 'Kiyinishim kerak', on: false },
  { id: 'two_thumbs', pair: ['10000', '10000'], icon: '\u{1F44D}', name: 'Ikki bosh barmoq',
    steps: ['Ikkala qo\u02bblni musht qiling', 'Ikkala bosh barmoqni tepaga ko\u02bbtaring'],
    text: 'Juda yaxshi, rahmat', on: true },
  { id: 'palm_index', pair: ['11111', '01000'], icon: '\u{1F4C4}', name: 'Kaft va ko\u02bbrsatkich',
    steps: ['Bir qo\u02bblni oching \u2014 bu "qog\u02bboz"', 'Ikkinchisi bilan unga ko\u02bbrsating'],
    text: 'Yozib bering', on: true },
  { id: 'two_call', pair: ['10001', '10001'], icon: '\u{1F4DE}', name: 'Ikki qo\u02bblda telefon',
    steps: ['Ikkala qo\u02bblda bosh barmoq va jimjiloqni chiqaring'],
    text: 'Tez yordam chaqiring', on: true },

  /* ---------- harakatli ---------- */
  { id: 'wave', special: 'wave', icon: '\u{1F44B}', name: 'Kaftni silkitish',
    steps: ['Kaftingizni oching', 'O\u02bbngga-chapga silkiting \u2014 kamida ikki marta'],
    text: 'Xayr, ko\u02bbrishguncha', on: true, dynamic: true },
];

/* tez qidirish uchun jadvallar */
const BY_SIG = {};
const BY_PAIR = {};
for (const g of BUILTINS) {
  if (g.sig) BY_SIG[g.sig] = g;
  if (g.pair) {
    BY_PAIR[g.pair[0] + '|' + g.pair[1]] = g;
    BY_PAIR[g.pair[1] + '|' + g.pair[0]] = g;
  }
}

export const BUILTIN_COUNT = BUILTINS.length;

/* ============================================================
   TANIB OLUVCHI
   ============================================================ */

export class BuiltinRecognizer {
  constructor() {
    this.map = {};
    this.enabled = true;
    this._xs = [];
  }

  setMap(map) {
    this.map = map || {};
  }

  meaningOf(def) {
    const m = this.map[def.id];
    return m && m.text ? m.text : def.text;
  }

  isOn(def) {
    const m = this.map[def.id];
    return m ? m.enabled !== false : def.on !== false;
  }

  reset() {
    this._xs = [];
  }

  _updateWave(lm) {
    const wrist = lm[0];
    const S = len(sub(lm[9], wrist)) || 1e-6;
    this._xs.push(wrist.x / S);
    if (this._xs.length > 14) this._xs.shift();
    if (this._xs.length < 8) return false;
    let flips = 0;
    let prev = 0;
    for (let i = 1; i < this._xs.length; i++) {
      const dx = this._xs[i] - this._xs[i - 1];
      const dir = dx > 0.05 ? 1 : dx < -0.05 ? -1 : 0;
      if (dir && prev && dir !== prev) flips++;
      if (dir) prev = dir;
    }
    /* Qo'l titrashi ham yo'nalishni tez-tez almashtiradi, lekin joyidan
       deyarli siljimaydi. Haqiqiy silkitishda qo'l kaft kengligidan
       kattaroq masofaga boradi. Shuning uchun yo'nalish almashuvi
       yetarli emas — SILJISH KENGLIGI ham tekshiriladi. */
    const range = Math.max(...this._xs) - Math.min(...this._xs);
    return flips >= 2 && range > 0.8;
  }

  /** @returns {{def, text, confidence}|null} */
  match(hands) {
    if (!this.enabled || !hands || !hands.length) {
      this._xs.length = 0;
      return null;
    }

    const m1 = handMetrics(hands[0].landmarks);

    /* ikki qo'l */
    if (hands.length > 1) {
      const m2 = handMetrics(hands[1].landmarks);
      if (!isDefinite(m1) || !isDefinite(m2)) return null;
      const g = BY_PAIR[m1.pattern + '|' + m2.pattern];
      if (g && this.isOn(g)) return { def: g, text: this.meaningOf(g), confidence: 0.92 };
      return null;
    }

    /* silkitish — shakldan oldin tekshiriladi, chunki u harakatli */
    const waving = this._updateWave(hands[0].landmarks);
    if (waving && m1.fingersExtCount >= 4) {
      const g = BUILTINS.find((x) => x.special === 'wave');
      if (g && this.isOn(g)) return { def: g, text: this.meaningOf(g), confidence: 0.9 };
    }

    /* halqa — barmoq uchlari tegib turgani imzoda ko'rinmaydi */
    if (m1.ringClosed && m1.ext[2] && m1.ext[3]) {
      const g = BUILTINS.find((x) => x.special === 'ring');
      if (g && this.isOn(g)) return { def: g, text: this.meaningOf(g), confidence: 0.9 };
    }

    /* Holat aniq bo'lmasa — hech narsa qaytarmaymiz */
    if (!isDefinite(m1)) return null;

    /* imzo bo'yicha qidirish */
    const g = BY_SIG[signatureOf(m1)];
    if (g && this.isOn(g)) return { def: g, text: this.meaningOf(g), confidence: 0.92 };
    return null;
  }
}

export function defaultMap() {
  const out = {};
  for (const b of BUILTINS) out[b.id] = { text: b.text, enabled: b.on !== false };
  return out;
}
