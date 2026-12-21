/* ============================================================
   vocabulary.js — boshlang'ich lug'at va alifbo
   ------------------------------------------------------------
   Bu yerda faqat IBORALAR RO'YXATI turadi — ishoralar emas.
   Ishorani har bir foydalanuvchi o'zi yozib oladi, chunki:
     - qo'l imkoniyati har kimda har xil;
     - shaxsiy namunalarga o'rgatilgan model ancha aniq ishlaydi.

   YANGI IBORA QO'SHISH: tegishli guruhning items ro'yxatiga
   { id, text, icon } qo'shing. id — takrorlanmas bo'lsin.
   ============================================================ */

/* Shoshilinch iboralar qizil rangda ko'rsatiladi va ro'yxat boshida turadi */
export const CATEGORIES = [
  {
    id: 'emergency',
    title: 'Shoshilinch',
    icon: '\u{1F6A8}',
    urgent: true,
    items: [
      { id: 'help', text: 'Yordam bering!', icon: '\u{1F64B}' },
      { id: 'pain', text: 'Og\u02bbriyapti', icon: '\u{1F915}' },
      { id: 'pain_here', text: 'Shu yerim og\u02bbriyapti', icon: '\u{1F449}' },
      { id: 'cant_breathe', text: 'Nafas ololmayapman', icon: '\u{1F62E}' },
      { id: 'call_doctor', text: 'Shifokor chaqiring', icon: '\u{1F469}\u200D\u2695\uFE0F' },
      { id: 'ambulance', text: 'Tez yordam chaqiring', icon: '\u{1F691}' },
      { id: 'call_family', text: 'Oilamga qo\u02bbng\u02bbiroq qiling', icon: '\u{1F4DE}' },
    ],
  },
  {
    id: 'needs',
    title: 'Asosiy ehtiyoj',
    icon: '\u{1F4A7}',
    items: [
      { id: 'water', text: 'Suv bering', icon: '\u{1F4A7}' },
      { id: 'food', text: 'Ovqat bering', icon: '\u{1F35B}' },
      { id: 'hungry', text: 'Och qoldim', icon: '\u{1F37D}\uFE0F' },
      { id: 'thirsty', text: 'Chanqadim', icon: '\u{1F964}' },
      { id: 'toilet', text: 'Hojatxonaga olib boring', icon: '\u{1F6BB}' },
      { id: 'medicine', text: 'Dori bering', icon: '\u{1F48A}' },
      { id: 'sleep', text: 'Uxlamoqchiman', icon: '\u{1F634}' },
      { id: 'cold', text: 'Sovqotdim', icon: '\u{1F976}' },
      { id: 'hot', text: 'Issiq', icon: '\u{1F975}' },
      { id: 'position', text: 'Holatimni o\u02bbzgartiring', icon: '\u{1F6CF}\uFE0F' },
    ],
  },
  {
    id: 'talk',
    title: 'Muloqot',
    icon: '\u{1F4AC}',
    items: [
      { id: 'yes', text: 'Ha', icon: '\u2705' },
      { id: 'no', text: 'Yo\u02bbq', icon: '\u274C' },
      { id: 'hello', text: 'Salom', icon: '\u{1F44B}' },
      { id: 'bye', text: 'Xayr', icon: '\u{1F44B}' },
      { id: 'thanks', text: 'Rahmat', icon: '\u{1F64F}' },
      { id: 'sorry', text: 'Kechirasiz', icon: '\u{1F647}' },
      { id: 'please', text: 'Iltimos', icon: '\u{1F91D}' },
      { id: 'dont_understand', text: 'Tushunmadim', icon: '\u2753' },
      { id: 'slower', text: 'Sekinroq gapiring', icon: '\u{1F40C}' },
      { id: 'repeat', text: 'Yana takrorlang', icon: '\u{1F501}' },
      { id: 'wait', text: 'Kutib turing', icon: '\u270B' },
      { id: 'done', text: 'Tugadi', icon: '\u{1F3C1}' },
      { id: 'my_name', text: 'Mening ismim\u2026', icon: '\u{1F4DB}' },
    ],
  },
  {
    id: 'feel',
    title: 'Holat va hissiyot',
    icon: '\u{1F642}',
    items: [
      { id: 'good', text: 'Yaxshiman', icon: '\u{1F44D}' },
      { id: 'bad', text: 'Yomonman', icon: '\u{1F44E}' },
      { id: 'tired', text: 'Charchadim', icon: '\u{1F62B}' },
      { id: 'happy', text: 'Xursandman', icon: '\u{1F60A}' },
      { id: 'sad', text: 'Xafaman', icon: '\u{1F622}' },
      { id: 'afraid', text: 'Qo\u02bbrqyapman', icon: '\u{1F628}' },
      { id: 'lonely', text: 'Yolg\u02bbizman', icon: '\u{1F97A}' },
    ],
  },
  {
    id: 'daily',
    title: 'Kundalik',
    icon: '\u{1F3E0}',
    items: [
      { id: 'phone', text: 'Telefonimni bering', icon: '\u{1F4F1}' },
      { id: 'tv', text: 'Televizorni yoqing', icon: '\u{1F4FA}' },
      { id: 'light', text: 'Chiroqni yoqing', icon: '\u{1F4A1}' },
      { id: 'light_off', text: 'Chiroqni o\u02bbchiring', icon: '\u{1F311}' },
      { id: 'window', text: 'Derazani oching', icon: '\u{1FA9F}' },
      { id: 'go_home', text: 'Uyga ketmoqchiman', icon: '\u{1F3E1}' },
      { id: 'go_out', text: 'Tashqariga chiqmoqchiman', icon: '\u{1F333}' },
      { id: 'alone', text: 'Yolg\u02bbiz qolishni xohlayman', icon: '\u{1F6AA}' },
    ],
  },
];

/* ------------------------------------------------------------
   ALIFBO
   Yangi o'zbek lotin alifbosi — 28 harf + tutuq belgisi.
   (O'RQ-1184-son qonun, 2026-yil 21-oktyabr; 2027-yil 22-apreldan.)
   Eski ustun — amaldagi yozuvda chiqarish uchun moslik jadvali.
   ------------------------------------------------------------ */
export const ALPHABET = [
  { id: 'a', neu: 'a', old: 'a' },
  { id: 'b', neu: 'b', old: 'b' },
  { id: 'c_che', neu: '\u00e7', old: 'ch' },
  { id: 'd', neu: 'd', old: 'd' },
  { id: 'e', neu: 'e', old: 'e' },
  { id: 'f', neu: 'f', old: 'f' },
  { id: 'g', neu: 'g', old: 'g' },
  { id: 'g_gayn', neu: '\u011f', old: 'g\u02bb' },
  { id: 'h', neu: 'h', old: 'h' },
  { id: 'i', neu: 'i', old: 'i' },
  { id: 'j', neu: 'j', old: 'j' },
  { id: 'k', neu: 'k', old: 'k' },
  { id: 'l', neu: 'l', old: 'l' },
  { id: 'm', neu: 'm', old: 'm' },
  { id: 'n', neu: 'n', old: 'n' },
  { id: 'o', neu: 'o', old: 'o' },
  { id: 'o_oe', neu: '\u00f6', old: 'o\u02bb' },
  { id: 'p', neu: 'p', old: 'p' },
  { id: 'q', neu: 'q', old: 'q' },
  { id: 'r', neu: 'r', old: 'r' },
  { id: 's', neu: 's', old: 's' },
  { id: 's_she', neu: '\u015f', old: 'sh' },
  { id: 't', neu: 't', old: 't' },
  { id: 'u', neu: 'u', old: 'u' },
  { id: 'v', neu: 'v', old: 'v' },
  { id: 'x', neu: 'x', old: 'x' },
  { id: 'y', neu: 'y', old: 'y' },
  { id: 'z', neu: 'z', old: 'z' },
  { id: 'apostrophe', neu: '\u02bc', old: '\u02bc' },
];

/** Harf identifikatori -> chiqariladigan belgi (tanlangan yozuvga qarab) */
export function letterOf(id, script) {
  const row = ALPHABET.find((l) => l.id === id);
  if (!row) return '';
  return script === 'old' ? row.old : row.neu;
}

/** Yangi yozuvdagi matnni amaldagi yozuvga o'girish (va teskarisi) */
export function convertScript(text, to) {
  if (to === 'old') {
    return text
      .replace(/\u00e7/g, 'ch')
      .replace(/\u00c7/g, 'Ch')
      .replace(/\u015f/g, 'sh')
      .replace(/\u015e/g, 'Sh')
      .replace(/\u00f6/g, 'o\u02bb')
      .replace(/\u00d6/g, 'O\u02bb')
      .replace(/\u011f/g, 'g\u02bb')
      .replace(/\u011e/g, 'G\u02bb');
  }
  return text
    .replace(/ch/g, '\u00e7')
    .replace(/Ch/g, '\u00c7')
    .replace(/sh/g, '\u015f')
    .replace(/Sh/g, '\u015e')
    .replace(/o[\u02bb\u2018'`]/g, '\u00f6')
    .replace(/O[\u02bb\u2018'`]/g, '\u00d6')
    .replace(/g[\u02bb\u2018'`]/g, '\u011f')
    .replace(/G[\u02bb\u2018'`]/g, '\u011e');
}

/** Lug'atdagi barcha iboralar — tekis ro'yxat */
export function allPhrases() {
  const out = [];
  for (const c of CATEGORIES) {
    for (const it of c.items) {
      out.push({ ...it, category: c.id, urgent: !!c.urgent });
    }
  }
  return out;
}

export function phraseById(id) {
  return allPhrases().find((p) => p.id === id) || null;
}
