/* ============================================================
   lugat.js — imo-ishora.uz rasmiy UzSL lug'ati
   ------------------------------------------------------------
   Egasi: "SHAROIT PLYUS" (imo-ishora.uz). Loyiha egasining aytishicha,
   foydalanishga ruxsat olingan.

   Ilovada so'zlar ro'yxati saqlanadi (data/lugat.txt), videolar esa
   lug'atning o'z serveridan ochiladi — shuning uchun internet kerak.
   Qator tuzilishi:  guruh|raqam-nom|video-belgi|so'z
   ============================================================ */

const HOST = 'https://dkn3dg181el03.cloudfront.net/uzsl/public/dictionary/';

/** guruh raqami -> [serverdagi papka, ekrandagi nom] */
export const GROUPS = {
  20: ['20-tez-tez-ishlatiladigan-sozlar', 'Ko\u02bbp ishlatiladigan so\u02bbzlar'],
  9: ['9-shifoxona', 'Shifoxona'],
  7: ['7-tanishuv', 'Tanishuv'],
  8: ['8-oila', 'Oila'],
  12: ['12-taomlar', 'Taomlar'],
  15: ['15-bozor-va-bozorlik', 'Bozor va bozorlik'],
  13: ['13-transport', 'Transport'],
  11: ['11-mahalla', 'Mahalla'],
  18: ['18-oshxona-jihozlari', 'Oshxona jihozlari'],
  19: ['19-huquq', 'Huquq'],
  1: ['1-ozbek-tilining-lotin-alifbosi', 'Alifbo'],
  2: ['2-sonlar', 'Sonlar'],
  3: ['3-fasllar', 'Fasllar'],
  4: ['4-hafta-kunlari', 'Hafta kunlari'],
  5: ['5-oylar', 'Oylar'],
  6: ['6-ranglar', 'Ranglar'],
  10: ['10-sport', 'Sport'],
  14: ['14-ozbek-urf-odatlari-va-madaniyati', 'Urf-odat va madaniyat'],
  16: ['16-ozbekiston-viloyatlari', 'Viloyatlar'],
  17: ['17-ozbekiston-viloyatlaridagi-yirik-shaharlar', 'Yirik shaharlar'],
};

/** Yozuv farqlarini yo'qotadi: Oʻ/O‘/O' bir xil, ş=sh, ç=ch, ğ=g */
export const norm = (s) =>
  s
    .toLowerCase()
    .replace(/ş/g, 'sh')
    .replace(/ç/g, 'ch')
    .replace(/[‘’ʻʼ'`]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

let list = null;

export async function loadLugat() {
  if (list) return list;
  const r = await fetch('data/lugat.txt');
  if (!r.ok) throw new Error('lugat ' + r.status);
  list = (await r.text())
    .trim()
    .split('\n')
    .map((line, i) => {
      const [g, slug, hash, word] = line.split('|');
      return { i, g, word, key: norm(word), url: `${HOST}${GROUPS[g][0]}/${slug}/${slug}/${slug}-signvideo-${hash}.mp4` };
    })
    .sort((a, b) => order(a.g) - order(b.g) || a.i - b.i);
  return list;
}

const ORDER = ['20', '9', '7', '8', '12', '15', '13', '11', '18', '19', '1', '2', '3', '4', '5', '6', '10', '14', '16', '17'];
const order = (g) => ORDER.indexOf(g);
export { ORDER };

/** Matn bo'yicha aynan mos so'z (o'rgatish oynasida videosini ko'rsatish uchun) */
export function findWord(all, text) {
  const k = norm(text);
  return k ? all.find((w) => w.key === k) || null : null;
}

/** Qidiruv: so'z boshidan mos kelganlar oldinda */
export function searchWords(all, query, group) {
  const q = norm(query);
  const base = group ? all.filter((w) => w.g === group) : all;
  if (!q) return base;
  const rank = (w) => (w.key === q ? 0 : w.key.startsWith(q) ? 1 : 2);
  return base.filter((w) => w.key.includes(q)).sort((a, b) => rank(a) - rank(b));
}
