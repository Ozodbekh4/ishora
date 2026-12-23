/* ============================================================
   i18n.js — interfeys tillari
   ------------------------------------------------------------
   YANGI TIL QO'SHISH:
   1. Quyidagi LANGS obyektiga yangi kalit qo'shing (masalan "ru").
   2. "uz" dagi barcha kalitlarni nusxalab, qiymatlarini tarjima qiling.
   3. Tayyor — til tanlash ro'yxatida avtomatik paydo bo'ladi.

   HTML da matn qo'yish:   <span data-i18n="app.title"></span>
   Atribut qo'yish:        <input data-i18n-placeholder="train.namePh">
   JS da:                  t('app.title')
   ============================================================ */

export const LANGS = {
  uz: {
    _name: "O'zbekcha",
    _dir: 'ltr',
    _speech: ['uz-UZ', 'tr-TR', 'ru-RU'], // ovoz tanlash tartibi

    app: {
      title: 'Ishora → Matn',
      subtitle: 'Qo\u02bbl ishoralarini matnga va ovozga aylantiruvchi vosita',
    },

    nav: {
      screenSay: '\u{1F4AC} Muloqot',
      screenSetup: '\u2699\uFE0F Sozlash',
      lugat: 'Lug\u02bbat',
      uzsl: '50 ta ishora',
      base: 'Oddiy ishoralar',
      vocab: 'Ishoralar',
      alphabet: 'Alifbo',
      quick: '\u26A1 Tezkor iboralar',
      keyboard: '\u2328\uFE0F Klaviatura',
      train: 'O\u02bbrgatish',
      settings: 'Sozlamalar',
      help: 'Yordam',
    },

    cam: {
      start: 'Kamerani yoqish',
      stop: 'To\u02bbxtatish',
      starting: 'Kamera yoqilmoqda\u2026',
      loading: 'Model yuklanmoqda\u2026',
      ready: 'Tayyor \u2014 ishora ko\u02bbrsating',
      noHand: 'Qo\u02bbl ko\u02bbrinmayapti',
      denied: 'Kameraga ruxsat berilmadi. Brauzer sozlamalaridan ruxsat bering.',
      insecure:
        'Kamera faqat https:// yoki localhost manzilida ishlaydi. README faylidagi ishga tushirish yo\u02bbriqnomasiga qarang.',
      noCam: 'Kamera topilmadi.',
      failed: 'Kamerani ochib bo\u02bblmadi:',
      mirror: 'Oyna effekti',
      callTitle: 'Ishora bilan gapirish',
      callSub: 'Kamerani yoqing \u2014 ishorangiz matnga va ovozga aylanadi',
      hands: 'qo\u02bbl',
      mode: 'Kirish rejimi',
      modeVocab: 'So\u02bbz va iboralar',
      modeAlpha: 'Harflab yozish',
      modeAll: 'Hammasi',
      modeUzsl: 'UzSL \u2014 50 ta imo-ishora',
    },

    lugat: {
      title: 'UzSL lug\u02bbati: 1557 ta ishora',
      intro:
        'So\u02bbzni bosing \u2014 ishora videosi ochiladi. Kamera bu ishoralarni taniydi: bittasini bir marta ko\u02bbrsating, qo\u02bblingizni tushiring va 5 ta variantdan keraklisini bosing.',
      find: 'So\u02bbz qidirish',
      all: 'Barcha guruhlar',
      more: 'Yana ko\u02bbrsatish',
      none: 'Bunday so\u02bbz topilmadi. Qisqaroq yozib ko\u02bbring.',
      teach: 'Kameraga o\u02bbrgatish',
      say: 'Gapga qo\u02bbshish',
      added: 'Qo\u02bbshildi: {word}',
      videoFail: 'Video ochilmadi. Lug\u02bbat videolari uchun internet kerak.',
      listFail: 'Ro\u02bbyxat yuklanmadi. Sahifani yangilang.',
      source: 'Videolar egasi: "SHAROIT PLYUS",',
    },

    dict: {
      title: 'Rasmiy UzSL lug\u02bbati',
      intro:
        'imo-ishora.uz \u2014 o\u02bbzbek imo-ishora tilining rasmiy onlayn lug\u02bbati: 2000+ so\u02bbz, har biri video bilan. Lingvistlar, karlar hamjamiyati yetakchilari va imo-ishora tili olimlari bilan birgalikda tuzilgan.',
      use:
        'Ishorani yozib olishdan oldin shu yerdan uning TO\u02bcG\u02bcRI bajarilishini ko\u02bbrib oling. Shunda sizning ishorangiz boshqa odamlar tushunadigan haqiqiy imo-ishora bo\u02bbladi.',
      open: 'Lug\u02bbatni ochish',
      openSearch: 'Lug\u02bbatdan qidirish',
      catHospital: '\u015eifoxona',
      catCommon: 'Tez-tez ishlatiladigan so\u02bbzlar',
      catFood: 'Taomlar',
      catFamily: 'Oila',
      catMeet: 'Tani\u015fuv',
      owner:
        'Lug\u02bbat Toshkent shahar "SHAROIT PLYUS" nogironlar jamoat birlashmasiga tegishli. Uning 1557 ta videosi ilovaning "Lug\u02bbat" bo\u02bblimida, to\u02bcg\u02bcridan-to\u02bcg\u02bcri lug\u02bbat serveridan ochiladi.',
    },

    mode: {
      lugat: 'UzSL lug\u02bbati \u2014 1454 ta so\u02bbz',
      lugatSub: '5 ta variant beradi, siz tanlaysiz',
      own: 'Oddiy ishoralar',
      ownSub: 'yengil, internetsiz ishlaydi',
      uzsl: 'UzSL \u2014 50 ta haqiqiy ishora',
      uzslSub: 'yuz va qo\u02bbllar ko\u02bbrinsin',
      how: 'Ishoralar qanday qilinadi?',
    },

    uzsl: {
      listTitle: 'O\u02bbzbek imo-ishora tili: 50 ta ishora',
      listIntro:
        'Rasmni bosing \u2014 ishora videosi sekinlashtirib ko\u02bbrsatiladi. Keyin shu ishorani kamera oldida takrorlang.',
      try: 'Kamerada sinab ko\u02bbrish',
      more: 'Yana 2000 dan ortiq ishora videosi rasmiy lug\u02bbatda:',
      videoFail: 'Video yuklanmadi. Internetni tekshirib, qayta bosing.',
      title: 'UzSL rejimi',
      ask:
        'Bu rejim qo\u02bbshimcha ~48 MB yuklab oladi va YUZINGIZ kameraga ko\u02bbrinib turishini talab qiladi. Davom etaylikmi?',
      loading: 'Yuklanmoqda: {part}',
      partLabels: 'ro\u02bbyxat',
      partRuntime: 'hisoblash kutubxonasi',
      partModel: 'model',
      partHolistic: 'yuz va tana kuzatuvi',
      ready: 'UzSL rejimi tayyor \u2014 ishorani bajaring',
      failed: 'UzSL rejimi yuklanmadi:',
      collecting: 'Ishora yozilmoqda\u2026',
      needFace: 'Yuzingiz kameraga ko\u02bbrinsin',
      lowConf: 'Ishonchsiz: {label}',
      note:
        'Ishorani boshlang va tugatgach qo\u02bblingizni pastga tushiring \u2014 so\u02bbz shundan keyin chiqadi. Ishonch past bo\u02bblsa, variantlardan birini tanlaysiz.',
      which: 'Qaysi biri?',
      avatar:
        'Videodagi odam \u2014 kompyuterda yaratilgan qahramon, harakatlar haqiqiy ishora yozuvidan olingan. Barmoq shakli ba\u02bczan noaniq chiqadi, shubha bo\u02bblsa rasmiy lug\u02bbatga qarang.',
      source: 'Manba: akkomron/uzslr-isolated-dynamic (muallif ruxsati bilan)',
      signList: 'Taniydigan ishoralar',
    },

    rec: {
      waiting: 'Kutilmoqda',
      holding: 'Ushlab turing\u2026',
      accepted: 'Qabul qilindi',
      detected: 'Tanildi',
      unknown: 'Noma\u02bclum ishora',
      confidence: 'Ishonch',
      moving: 'Harakat\u2026',
      empty: 'Oddiy ishoralar yoqilgan \u2014 "Oddiy ishoralar" bo\u02bblimidagi ishoralarni darhol sinab ko\u02bbring. O\u02bbz ishorangizni qo\u02bbshish uchun "Ishoralar" bo\u02bblimiga o\u02bbting.',
      emptyShort: 'Ishora o\u02bbrgatilmagan',
    },

    text: {
      label: 'Yig\u02bbilgan matn',
      placeholder: 'Bu yerda ishoralardan yig\u02bbilgan matn paydo bo\u02bbladi\u2026',
      speak: 'O\u02bbqish',
      copy: 'Nusxa',
      copied: 'Nusxalandi',
      space: 'Bo\u02bbsh joy',
      backspace: 'Bitta o\u02bbchirish',
      clear: 'Tozalash',
      clearAsk: 'Matn to\u02bbliq tozalansinmi?',
      newLine: 'Yangi qator',
    },

    base: {
      title: 'Oddiy ishoralar',
      intro:
        'Bularni shu ilova uchun o\u02bbzimiz tuzganmiz: ular rasmiy o\u02bbzbek imo-ishora tili (UzSL) emas, boshqa odamlar ularni tushunmasligi mumkin. Haqiqiy ishoralar "Lug\u02bbat" bo\u02bblimida. Bular darhol ishlaydi \u2014 o\u02bbrgatish shart emas. Ilova barmoqlarning holatini o\u02bblchab taniydi, shuning uchun har qanday qo\u02bblga mos keladi.',
      meaning: 'Ma\u02bcnosi',
      meaningPh: 'Bu ishora nimani bildirsin?',
      on: 'Yoqilgan',
      how: 'Qanday qilinadi',
      asCamera: 'Kamera shunday ko\u02bbradi',
      count:
        'Yoqilgan: {on} / {total}. Qolganlari o\u02bbchirilgan \u2014 kerak bo\u02bblsa yoqing. Bir vaqtda juda ko\u02bbp ishora yoqilsa, ular bir-biriga o\u02bbxshab qolib, xato tanish ehtimoli oshadi.',
      saved: 'Ma\u02bcno o\u02bbzgartirildi',
      useBuiltin: 'Oddiy ishoralardan foydalanish',
      useBuiltinHint:
        'O\u02bbzingiz yozib olgan ishora doim ustun turadi. Oddiy ishora faqat mos keladigan o\u02bbrgatilgan ishora topilmaganda ishlaydi.',
      reset: 'Standart ma\u02bcnolarni qaytarish',
      twoHands: 'ikki qo\u02bbl',
      dynamic: 'harakatli',
    },

    vocab: {
      title: 'So\u02bbz va iboralar lug\u02bbati',
      intro:
        'Har bir ibora uchun o\u02bbzingizga qulay ishorani yozib oling. Standart imo-ishora shart emas \u2014 qo\u02bblingiz bajara oladigan harakatni tanlang.',
      trained: 'o\u02bbrgatilgan',
      untrained: 'bo\u02bbsh',
      record: 'Yozib olish',
      rerecord: 'Qayta yozish',
      remove: 'O\u02bbchirish',
      removeAsk: 'Bu ishora o\u02bbchirilsinmi?',
      add: 'Yangi ibora qo\u02bbshish',
      addPh: 'Ibora matnini yozing\u2026',
      samples: 'namuna',
      emergency: 'Shoshilinch',
      progress: 'O\u02bbrgatilgan: {done} / {total}',
      speakOnDetect: 'Tanilganda darhol ovoz chiqarsin',
    },

    alpha: {
      title: 'Alifbo (daktil)',
      intro:
        'Harflab yozish sekin \u2014 uni faqat ism, joy nomi va lug\u02bbatda yo\u02bbq so\u02bbzlar uchun ishlating. Har bir harf uchun barmoq ishorasini o\u02bbzingiz yozib olasiz.',
      newAlpha: 'Yangi alifbo (28 harf)',
      oldAlpha: 'Amaldagi yozuv (o\u02bb, g\u02bb, sh, ch)',
      outputAs: 'Matnni shu yozuvda chiqarish:',
      apostrophe: 'Tutuq belgisi',
    },

    quick: {
      title: 'Tezkor iboralar',
      intro:
        'Kamera ishlamasa yoki shoshilinch holatda \u2014 tugmani bosing. Ishora o\u02bbrgatish shart emas.',
      hint: 'Tugmani bosing \u2014 matnga qo\u02bbshiladi va ovoz chiqadi.',
    },

    kb: {
      title: 'Klaviatura',
      intro:
        'Lug\u02bbatda yo\u02bbq istalgan so\u02bbzni shu yerda yozib, ovozga chiqarishingiz mumkin \u2014 ism, joy nomi, kutilmagan so\u02bbz uchun.',
      suggest: 'Taklif qilingan so\u02bbzlar',
      typeHint: 'Yozishni boshlang \u2014 so\u02bbz takliflari shu yerda chiqadi',
      hint: 'Yozgan so\u02bbzlaringiz eslab qolinadi va keyingi safar birinchi bo\u02bblib taklif qilinadi.',
    },

    train: {
      title: 'Ishora yozib olish',
      step1: 'Qaysi ibora uchun?',
      step2: 'Ishorani ko\u02bbrsating',
      step3: 'Tekshirish',
      pick: 'Lug\u02bbatdan tanlang yoki yangisini yozing',
      namePh: 'Yangi ibora matni\u2026',
      kind: 'Ishora turi',
      kindStatic: 'Qimirlamaydigan (qo\u02bbl bir holatda turadi)',
      kindDynamic: 'Harakatli (qo\u02bbl harakat qiladi)',
      kindAuto: 'O\u02bbzi aniqlasin',
      handsOne: 'Bir qo\u02bbl',
      handsTwo: 'Ikki qo\u02bbl',
      handsAuto: 'O\u02bbzi aniqlasin',
      startRec: 'Yozib olishni boshlash',
      getReady: 'Tayyorlaning\u2026',
      holdNow: 'Ushlab turing!',
      doNow: 'Harakatni bajaring!',
      captured: '{n} ta namuna olindi',
      needHand: 'Qo\u02bbl ko\u02bbrinmayapti \u2014 qo\u02bblingizni kameraga tuting',
      again: 'Yana bir marta',
      save: 'Saqlash',
      saved: 'Saqlandi',
      cancel: 'Bekor qilish',
      testHint: 'Saqlagandan keyin shu ishorani ko\u02bbrsatib, to\u02bbg\u02bbri tanilayotganini tekshiring.',
      tip1: 'Qo\u02bblingiz to\u02bbliq kadrda bo\u02bblsin.',
      tip2: 'Yorug\u02bblik yuzingizga emas, qo\u02bblingizga tushsin.',
      tip3: 'Har safar biroz boshqacha burchakda ko\u02bbrsating \u2014 shunda aniqroq taniydi.',
      needCam: 'Avval kamerani yoqing.',

      seriesTitle: 'Ketma-ket o\u02bbrgatish',
      seriesIntro:
        'Guruhni tanlang \u2014 ilova ro\u02bbyxat bo\u02bbylab o\u02bbzi yuradi: iborani ko\u02bbrsatadi, sanaydi, yozib oladi va keyingisiga o\u02bbtadi. Bitta ishora ~12 soniya.',
      seriesPick: 'Qaysi guruh?',
      seriesOnlyEmpty: 'Faqat hali o\u02bbrgatilmaganlari',
      seriesStart: 'Boshlash',
      seriesStop: 'To\u02bbxtatish',
      seriesSkip: 'O\u02bbtkazib yuborish',
      seriesOf: '{i} / {n}',
      seriesNext: 'Keyingisi:',
      seriesDone: 'Tugadi! {n} ta ishora yozib olindi.',
      seriesNothing: 'Bu guruhda yozib olinadigan ibora qolmadi.',
      seriesPause: 'Tayyorlaning\u2026',
      tooFew:
        'Yetarli namuna yig\u02bbilmadi \u2014 ishora saqlanmadi. Qo\u02bblingiz kamerada to\u02bbliq ko\u02bbringanini tekshirib, qaytadan urinib ko\u02bbring.',
      tooFewHint:
        'Sabablari: qo\u02bbl kadrdan chiqib ketgan, yorug\u02bblik yetarli emas yoki qurilma sekin ishlayapti. Sozlamalardan "Yengil" model sifatini tanlab ko\u02bbring.',
      conflict:
        'Diqqat: bu ishora "{other}" ishorasiga juda o\u02bbxshash. Boshqacharoq ishora tanlashni maslahat beramiz.',
    },

    set: {
      title: 'Sozlamalar',
      profile: 'Foydalanuvchi',
      profileNew: 'Yangi foydalanuvchi',
      profileNamePh: 'Ism\u2026',
      profileHint:
        'Har bir foydalanuvchining o\u02bbz ishoralari bo\u02bbladi. Bitta qurilmada bir necha kishi ishlatishi mumkin.',
      profileRemove: 'Foydalanuvchini o\u02bbchirish',
      profileRemoveAsk: 'Bu foydalanuvchi va uning barcha ishoralari o\u02bbchirilsinmi?',

      recognition: 'Tanish aniqligi',
      threshold: 'Qat\u02bbiylik',
      thresholdHint:
        'Pastroq = kamroq xato, lekin ishorani tanimasligi mumkin. Balandroq = tezroq taniydi, lekin xato ko\u02bbpayadi.',
      confirmFrames: 'Tasdiqlash uchun kadrlar soni',
      confirmFramesHint: 'Ishora necha kadr barqaror tursa, qabul qilinadi.',
      cooldown: 'Takroriy ishora oralig\u02bbi (soniya)',
      quality: 'Model sifati',
      qualityLite: 'Yengil (sekin qurilmalar uchun)',
      qualityFull: 'To\u02bbliq (aniqroq)',

      access: 'Qulaylik',
      effects: 'Vizual effektlar',
      effectsHint:
        'Animatsiya va yorqin effektlar. Sekin telefonda yoki chalg\u02bbitsa o\u02bbchiring \u2014 ilovaning ishlashiga ta\u02bcsir qilmaydi.',
      effectsOn: 'Yoqilgan',
      effectsOff: 'O\u02bbchirilgan',
      effectsAuto: 'Sekin qurilma aniqlandi \u2014 effektlar o\u02bbchirildi',
      fontSize: 'Matn kattaligi',
      contrast: 'Yuqori kontrast',
      bigButtons: 'Katta tugmalar',
      reduceMotion: 'Animatsiyani kamaytirish',
      autoSpeak: 'Har bir so\u02bbzni avtomatik o\u02bbqish',
      voice: 'Ovoz',
      voiceNone: 'Ovoz topilmadi',
      voiceTest: 'Sinab ko\u02bbrish',
      rate: 'Ovoz tezligi',

      data: 'Ma\u02bclumotlar',
      dataHint:
        'Barcha ishoralar faqat shu qurilmada saqlanadi \u2014 internetga hech narsa yuborilmaydi.',
      base: 'Standart baza',
      baseHint:
        'Loyiha bilan birga keladigan tayyor ishoralar to\u02bbplami. Yangi foydalanuvchi uchun ilova bo\u02bbsh emas, ishlaydigan holda ochiladi. O\u02bbz ishorangiz ustidan yozilmaydi.',
      baseLoad: 'Standart bazani yuklash',
      baseLoaded: '{n} ta tayyor ishora qo\u02bbshildi',
      baseNone: 'Bu loyihada standart baza yo\u02bbq (base-model.json fayli topilmadi)',
      baseMake: 'Joriy ishoralardan standart baza yasash',
      baseMakeHint:
        'Yuklab olingan faylni loyihaning ildiziga base-model.json nomi bilan qo\u02bbying \u2014 shundan keyin saytni ochgan har bir yangi odamda shu ishoralar tayyor turadi.',
      export: 'Zaxira nusxa (JSON)',
      import: 'Zaxiradan tiklash',
      imported: '{n} ta ishora tiklandi',
      importFail: 'Faylni o\u02bbqib bo\u02bblmadi',
      reset: 'Hammasini o\u02bbchirish',
      resetAsk: 'BARCHA ishoralar va foydalanuvchilar o\u02bbchirilsinmi? Buni qaytarib bo\u02bblmaydi.',
      storage: 'Band qilingan joy',
    },

    help: {
      title: 'Yordam',
      h1: 'Qanday boshlash kerak',
      p1: '1. "Kamerani yoqish" tugmasini bosing va ruxsat bering.\n2. "Sozlash" ichidagi "Ishoralar" bo\u02bblimiga o\u02bbting.\n3. Lug\u02bbatdan ibora tanlab, unga o\u02bbzingizga qulay ishorani yozib oling.\n4. 10\u201315 ta ibora o\u02bbrgatilgandan keyin "Lug\u02bbat" rejimida ishlatishingiz mumkin.',
      h2: 'Aniqlik pasaysa',
      p2: 'Yorug\u02bblikni yaxshilang, qo\u02bblingiz to\u02bbliq kadrda bo\u02bblsin, orqa fon sodda bo\u02bblsin. O\u02bbxshash ishoralarni qayta yozib oling.',
      h3: 'Muhim ogohlantirish',
      p3: 'Bu vosita shoshilinch va hayot uchun xavfli holatlarda yagona aloqa vositasi bo\u02bblmasligi kerak. Yorug\u02bblik, kamera yoki quvvat muammosi bo\u02bblishi mumkin. Har doim yonida yozma usul va "Tezkor iboralar" paneli tursin.',
      h4: 'Maxfiylik',
      p4: 'Kamera tasviri qurilmadan chiqmaydi. Hech qanday server, hisob yoki internet aloqasi talab qilinmaydi. Barcha ishoralar brauzer xotirasida saqlanadi.',
      offlineOk: 'Oflayn ishlashga tayyor',
      offlineWait: 'Oflayn uchun fayllar yuklanmoqda\u2026',
    },

    common: {
      yes: 'Ha',
      no: 'Yo\u02bbq',
      ok: 'Tushunarli',
      close: 'Yopish',
      back: 'Orqaga',
      next: 'Keyingi',
      all: 'Barchasi',
      none: 'Yo\u02bbq',
      on: 'Yoqilgan',
      off: 'O\u02bbchirilgan',
    },
  },
};

/* ---- ichki mexanizm ---- */

let current = 'uz';

export function setLang(code) {
  if (LANGS[code]) current = code;
  try {
    localStorage.setItem('ishora.lang', current);
  } catch (e) {
    /* xotira yopiq bo'lishi mumkin */
  }
  document.documentElement.lang = current;
  document.documentElement.dir = LANGS[current]._dir || 'ltr';
  applyI18n();
}

export function getLang() {
  return current;
}

export function initLang() {
  let saved = null;
  try {
    saved = localStorage.getItem('ishora.lang');
  } catch (e) {
    /* e'tiborsiz */
  }
  current = saved && LANGS[saved] ? saved : 'uz';
  document.documentElement.lang = current;
}

/** t('vocab.title') yoki t('vocab.progress', {done:3, total:37}) */
export function t(path, vars) {
  const parts = path.split('.');
  let node = LANGS[current];
  for (const p of parts) {
    if (node == null) break;
    node = node[p];
  }
  if (node == null && current !== 'uz') {
    node = LANGS.uz;
    for (const p of parts) {
      if (node == null) break;
      node = node[p];
    }
  }
  let s = typeof node === 'string' ? node : path;
  if (vars) {
    for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  }
  return s;
}

/** Sahifadagi barcha data-i18n elementlarini yangilaydi */
export function applyI18n(root) {
  const scope = root || document;
  scope.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
  scope.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-label')));
  });
  scope.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.getAttribute('data-i18n-title'));
  });
}

export function speechLangs() {
  return LANGS[current]._speech || ['uz-UZ'];
}
