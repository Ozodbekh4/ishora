/* ============================================================
   vocabulary.js — lug'at, alifbo va so'z bashorati ro'yxati
   ------------------------------------------------------------
   Bu yerda faqat IBORALAR RO'YXATI turadi — ishoralar emas.
   Ishorani har bir foydalanuvchi o'zi yozib oladi, chunki:
     - qo'l imkoniyati har kimda har xil;
     - shaxsiy namunalarga o'rgatilgan model ancha aniq ishlaydi.

   YANGI IBORA QO'SHISH: tegishli guruhning items ro'yxatiga
   { id, text, icon } qo'shing. id takrorlanmas va lotin
   harflarida bo'lsin (ichki nom, foydalanuvchiga ko'rinmaydi).

   DIQQAT: bu faylni o'zgartirgandan keyin sw.js dagi
   CACHE = 'ishora-vN' raqamini oshiring, aks holda eski
   foydalanuvchilarda keshlangan nusxa qolib ketadi.
   ============================================================ */

/* "Imo-ishora tili (UzSL)" guruhidagi so'zlar akkomron/uzslr-isolated-dynamic
   loyihasining 50 ta ishorasiga mos keladi. Bu yerda faqat SO'ZLAR ro'yxati —
   ishoralarning o'zi emas. Ularning to'g'ri bajarilishini rasmiy lug'atdan
   ko'rish mumkin: https://imo-ishora.uz */
export const CATEGORIES = [
  /* ---------------------------------------------------- */
  {
    id: 'emergency',
    title: 'Shoshilinch',
    icon: '\u{1F6A8}',
    urgent: true,
    items: [
      { id: 'help', text: 'Yordam bering!', icon: '\u{1F64B}' },
      { id: 'pain', text: 'Og\u02bbriyapti', icon: '\u{1F915}' },
      { id: 'pain_here', text: 'Shu yerim og\u02bbriyapti', icon: '\u{1F449}' },
      { id: 'pain_strong', text: 'Juda qattiq og\u02bbriyapti', icon: '\u{1F629}' },
      { id: 'cant_breathe', text: 'Nafas ololmayapman', icon: '\u{1F62E}' },
      { id: 'chest', text: 'Yuragim siqilyapti', icon: '\u2764\uFE0F' },
      { id: 'dizzy', text: 'Boshim aylanyapti', icon: '\u{1F635}' },
      { id: 'call_doctor', text: 'Shifokor chaqiring', icon: '\u{1F469}\u200D\u2695\uFE0F' },
      { id: 'ambulance', text: 'Tez yordam chaqiring', icon: '\u{1F691}' },
      { id: 'call_family', text: 'Oilamga qo\u02bbng\u02bbiroq qiling', icon: '\u{1F4DE}' },
      { id: 'fell', text: 'Yiqilib tushdim', icon: '\u{1F93E}' },
      { id: 'fire', text: 'Yong\u02bbin!', icon: '\u{1F525}' },
    ],
  },

  /* ---------------------------------------------------- */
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
      { id: 'wake', text: 'Uyg\u02bbotmang', icon: '\u{1F92B}' },
      { id: 'cold', text: 'Sovqotdim', icon: '\u{1F976}' },
      { id: 'hot', text: 'Issiq', icon: '\u{1F975}' },
      { id: 'blanket', text: 'Ustimni yoping', icon: '\u{1F6CF}\uFE0F' },
      { id: 'position', text: 'Holatimni o\u02bbzgartiring', icon: '\u{1F504}' },
      { id: 'sit', text: 'O\u02bbtirmoqchiman', icon: '\u{1FA91}' },
      { id: 'stand', text: 'Turmoqchiman', icon: '\u{1F9CD}' },
      { id: 'walk_help', text: 'Yurishga yordam bering', icon: '\u{1F9AF}' },
      { id: 'wash', text: 'Yuvinmoqchiman', icon: '\u{1F6BF}' },
      { id: 'clothes', text: 'Kiyinishim kerak', icon: '\u{1F455}' },
      { id: 'glasses', text: 'Ko\u02bbzoynagimni bering', icon: '\u{1F453}' },
      { id: 'air', text: 'Havo kerak, deraza oching', icon: '\u{1FA9F}' },
      { id: 'quiet', text: 'Jim bo\u02bbling, iltimos', icon: '\u{1F92B}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'talk',
    title: 'Muloqot',
    icon: '\u{1F4AC}',
    items: [
      { id: 'yes', text: 'Ha', icon: '\u2705' },
      { id: 'no', text: 'Yo\u02bbq', icon: '\u274C' },
      { id: 'maybe', text: 'Balki', icon: '\u{1F914}' },
      { id: 'hello', text: 'Salom', icon: '\u{1F44B}' },
      { id: 'good_morning', text: 'Xayrli tong', icon: '\u{1F305}' },
      { id: 'good_night', text: 'Xayrli tun', icon: '\u{1F319}' },
      { id: 'bye', text: 'Xayr', icon: '\u{1F44B}' },
      { id: 'thanks', text: 'Rahmat', icon: '\u{1F64F}' },
      { id: 'big_thanks', text: 'Katta rahmat sizga', icon: '\u{1F49D}' },
      { id: 'sorry', text: 'Kechirasiz', icon: '\u{1F647}' },
      { id: 'please', text: 'Iltimos', icon: '\u{1F91D}' },
      { id: 'dont_understand', text: 'Tushunmadim', icon: '\u2753' },
      { id: 'understood', text: 'Tushundim', icon: '\u{1F4A1}' },
      { id: 'slower', text: 'Sekinroq gapiring', icon: '\u{1F40C}' },
      { id: 'repeat', text: 'Yana takrorlang', icon: '\u{1F501}' },
      { id: 'louder', text: 'Balandroq gapiring', icon: '\u{1F50A}' },
      { id: 'wait', text: 'Kutib turing', icon: '\u270B' },
      { id: 'done', text: 'Tugadi', icon: '\u{1F3C1}' },
      { id: 'my_name', text: 'Mening ismim\u2026', icon: '\u{1F4DB}' },
      { id: 'nice_meet', text: 'Tanishganimdan xursandman', icon: '\u{1F91D}' },
      { id: 'how_are_you', text: 'Qalaysiz?', icon: '\u{1F642}' },
      { id: 'look_at_me', text: 'Menga qarang', icon: '\u{1F440}' },
      { id: 'write_it', text: 'Yozib bering', icon: '\u270D\uFE0F' },
      { id: 'later', text: 'Keyinroq', icon: '\u23F3' },
      { id: 'agree', text: 'Roziman', icon: '\u{1F44C}' },
      { id: 'disagree', text: 'Rozi emasman', icon: '\u{1F645}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'feel',
    title: 'Holat va hissiyot',
    icon: '\u{1F642}',
    items: [
      { id: 'good', text: 'Yaxshiman', icon: '\u{1F44D}' },
      { id: 'bad', text: 'Yomonman', icon: '\u{1F44E}' },
      { id: 'better', text: 'Yaxshi bo\u02bblyapman', icon: '\u{1F4C8}' },
      { id: 'worse', text: 'Yomonlashyapman', icon: '\u{1F4C9}' },
      { id: 'tired', text: 'Charchadim', icon: '\u{1F62B}' },
      { id: 'happy', text: 'Xursandman', icon: '\u{1F60A}' },
      { id: 'sad', text: 'Xafaman', icon: '\u{1F622}' },
      { id: 'afraid', text: 'Qo\u02bbrqyapman', icon: '\u{1F628}' },
      { id: 'angry', text: 'Jahlim chiqyapti', icon: '\u{1F620}' },
      { id: 'lonely', text: 'Yolg\u02bbizman', icon: '\u{1F97A}' },
      { id: 'bored', text: 'Zerikdim', icon: '\u{1F644}' },
      { id: 'worried', text: 'Xavotirdaman', icon: '\u{1F61F}' },
      { id: 'calm', text: 'Tinchman', icon: '\u{1F60C}' },
      { id: 'love_you', text: 'Sizni yaxshi ko\u02bbraman', icon: '\u2764\uFE0F' },
      { id: 'miss_you', text: 'Sizni sog\u02bbindim', icon: '\u{1F495}' },
      { id: 'thank_feel', text: 'Minnatdorman', icon: '\u{1F64C}' },
      { id: 'need_rest', text: 'Dam olishim kerak', icon: '\u{1F6CC}' },
      { id: 'uncomfortable', text: 'Noqulay', icon: '\u{1F615}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'body',
    title: 'Tana va sog\u02bbliq',
    icon: '\u{1FA7A}',
    items: [
      { id: 'head', text: 'Boshim', icon: '\u{1F9E0}' },
      { id: 'eye', text: 'Ko\u02bbzim', icon: '\u{1F441}\uFE0F' },
      { id: 'ear', text: 'Qulog\u02bbim', icon: '\u{1F442}' },
      { id: 'tooth', text: 'Tishim', icon: '\u{1F9B7}' },
      { id: 'throat', text: 'Tomog\u02bbim', icon: '\u{1F5E3}\uFE0F' },
      { id: 'chest_b', text: 'Ko\u02bbkragim', icon: '\u{1FAC1}' },
      { id: 'stomach', text: 'Qornim', icon: '\u{1FAC3}' },
      { id: 'back', text: 'Belim', icon: '\u{1F9B4}' },
      { id: 'hand_b', text: 'Qo\u02bblim', icon: '\u270B' },
      { id: 'leg', text: 'Oyog\u02bbim', icon: '\u{1F9B5}' },
      { id: 'fever', text: 'Isitmam bor', icon: '\u{1F321}\uFE0F' },
      { id: 'cough', text: 'Yo\u02bbtalyapman', icon: '\u{1F927}' },
      { id: 'nausea', text: 'Ko\u02bbnglim aynayapti', icon: '\u{1F922}' },
      { id: 'itch', text: 'Qichishyapti', icon: '\u{1F91A}' },
      { id: 'numb', text: 'Uvishib qoldi', icon: '\u{1F9CA}' },
      { id: 'cant_sleep', text: 'Uxlay olmayapman', icon: '\u{1F515}' },
      { id: 'allergy', text: 'Menda allergiya bor', icon: '\u26A0\uFE0F' },
      { id: 'took_medicine', text: 'Dorini ichdim', icon: '\u2714\uFE0F' },
      { id: 'not_took', text: 'Dorini ichmadim', icon: '\u2716\uFE0F' },
      { id: 'doctor_when', text: 'Shifokor qachon keladi?', icon: '\u23F0' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'food',
    title: 'Ovqat va ichimlik',
    icon: '\u{1F35C}',
    items: [
      { id: 'bread', text: 'Non', icon: '\u{1F35E}' },
      { id: 'soup', text: 'Sho\u02bbrva', icon: '\u{1F372}' },
      { id: 'rice', text: 'Osh', icon: '\u{1F35A}' },
      { id: 'meat', text: 'Go\u02bbsht', icon: '\u{1F356}' },
      { id: 'fruit', text: 'Meva', icon: '\u{1F34E}' },
      { id: 'vegetable', text: 'Sabzavot', icon: '\u{1F955}' },
      { id: 'milk', text: 'Sut', icon: '\u{1F95B}' },
      { id: 'tea', text: 'Choy', icon: '\u{1F375}' },
      { id: 'coffee', text: 'Qahva', icon: '\u2615' },
      { id: 'sweet', text: 'Shirinlik', icon: '\u{1F36C}' },
      { id: 'salt', text: 'Tuz kerak', icon: '\u{1F9C2}' },
      { id: 'more_food', text: 'Yana bering', icon: '\u2795' },
      { id: 'enough', text: 'Yetadi, rahmat', icon: '\u{1F91A}' },
      { id: 'dont_like', text: 'Buni yemayman', icon: '\u{1F611}' },
      { id: 'too_hot_food', text: 'Juda issiq', icon: '\u{1F525}' },
      { id: 'too_cold_food', text: 'Sovib qolibdi', icon: '\u{1F9CA}' },
      { id: 'small_pieces', text: 'Maydalab bering', icon: '\u{1F52A}' },
      { id: 'cant_swallow', text: 'Yuta olmayapman', icon: '\u26A0\uFE0F' },
      { id: 'feed_me', text: 'Ovqatlantirib yuboring', icon: '\u{1F944}' },
      { id: 'straw', text: 'Naycha bering', icon: '\u{1F964}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'people',
    title: 'Odamlar',
    icon: '\u{1F465}',
    items: [
      { id: 'mother', text: 'Onam', icon: '\u{1F469}' },
      { id: 'father', text: 'Otam', icon: '\u{1F468}' },
      { id: 'wife', text: 'Xotinim', icon: '\u{1F470}' },
      { id: 'husband', text: 'Erim', icon: '\u{1F935}' },
      { id: 'child', text: 'Bolam', icon: '\u{1F9D2}' },
      { id: 'brother', text: 'Akam', icon: '\u{1F466}' },
      { id: 'sister', text: 'Opam', icon: '\u{1F467}' },
      { id: 'friend', text: 'Do\u02bbstim', icon: '\u{1F91D}' },
      { id: 'doctor_p', text: 'Shifokor', icon: '\u{1F469}\u200D\u2695\uFE0F' },
      { id: 'nurse', text: 'Hamshira', icon: '\u{1F3E5}' },
      { id: 'teacher', text: 'O\u02bbqituvchi', icon: '\u{1F9D1}\u200D\u{1F3EB}' },
      { id: 'neighbour', text: 'Qo\u02bbshni', icon: '\u{1F3E0}' },
      { id: 'me', text: 'Men', icon: '\u{1F464}' },
      { id: 'you', text: 'Siz', icon: '\u{1F449}' },
      { id: 'together', text: 'Birga', icon: '\u{1F46B}' },
      { id: 'alone_want', text: 'Yolg\u02bbiz qolay', icon: '\u{1F6AA}' },
      { id: 'who_came', text: 'Kim keldi?', icon: '\u{1F6CE}\uFE0F' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'home',
    title: 'Uy va kundalik',
    icon: '\u{1F3E0}',
    items: [
      { id: 'phone', text: 'Telefonimni bering', icon: '\u{1F4F1}' },
      { id: 'tv', text: 'Televizorni yoqing', icon: '\u{1F4FA}' },
      { id: 'tv_off', text: 'Televizorni o\u02bbchiring', icon: '\u{1F4F4}' },
      { id: 'music', text: 'Musiqa qo\u02bbying', icon: '\u{1F3B5}' },
      { id: 'light', text: 'Chiroqni yoqing', icon: '\u{1F4A1}' },
      { id: 'light_off', text: 'Chiroqni o\u02bbchiring', icon: '\u{1F311}' },
      { id: 'window_open', text: 'Derazani oching', icon: '\u{1FA9F}' },
      { id: 'window_close', text: 'Derazani yoping', icon: '\u{1F512}' },
      { id: 'door', text: 'Eshikni yoping', icon: '\u{1F6AA}' },
      { id: 'book', text: 'Kitob o\u02bbqimoqchiman', icon: '\u{1F4D6}' },
      { id: 'charge', text: 'Quvvat tugayapti', icon: '\u{1F50B}' },
      { id: 'wifi', text: 'Internet ishlamayapti', icon: '\u{1F4F6}' },
      { id: 'clean', text: 'Tozalab bering', icon: '\u{1F9F9}' },
      { id: 'go_home', text: 'Uyga ketmoqchiman', icon: '\u{1F3E1}' },
      { id: 'go_out', text: 'Tashqariga chiqmoqchiman', icon: '\u{1F333}' },
      { id: 'money', text: 'Pul kerak', icon: '\u{1F4B5}' },
      { id: 'shop', text: 'Do\u02bbkonga borish kerak', icon: '\u{1F6D2}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'place',
    title: 'Joy va harakat',
    icon: '\u{1F4CD}',
    items: [
      { id: 'here', text: 'Bu yerda', icon: '\u{1F4CD}' },
      { id: 'there', text: 'U yerda', icon: '\u{1F449}' },
      { id: 'come', text: 'Keling', icon: '\u{1F44B}' },
      { id: 'go', text: 'Boring', icon: '\u27A1\uFE0F' },
      { id: 'stop', text: 'To\u02bbxtang', icon: '\u270B' },
      { id: 'up', text: 'Yuqoriga', icon: '\u2B06\uFE0F' },
      { id: 'down', text: 'Pastga', icon: '\u2B07\uFE0F' },
      { id: 'left', text: 'Chapga', icon: '\u2B05\uFE0F' },
      { id: 'right', text: 'O\u02bbngga', icon: '\u27A1\uFE0F' },
      { id: 'hospital', text: 'Shifoxona', icon: '\u{1F3E5}' },
      { id: 'home_place', text: 'Uy', icon: '\u{1F3E0}' },
      { id: 'street', text: 'Ko\u02bbcha', icon: '\u{1F6E3}\uFE0F' },
      { id: 'car', text: 'Mashina', icon: '\u{1F697}' },
      { id: 'taxi', text: 'Taksi chaqiring', icon: '\u{1F696}' },
      { id: 'wheelchair', text: 'Nogironlar aravachasi', icon: '\u{1F9BC}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'time',
    title: 'Vaqt',
    icon: '\u23F0',
    items: [
      { id: 'now', text: 'Hozir', icon: '\u23F1\uFE0F' },
      { id: 'soon', text: 'Tezda', icon: '\u23E9' },
      { id: 'later_t', text: 'Keyinroq', icon: '\u23F3' },
      { id: 'today', text: 'Bugun', icon: '\u{1F4C5}' },
      { id: 'tomorrow', text: 'Ertaga', icon: '\u{1F5D3}\uFE0F' },
      { id: 'yesterday', text: 'Kecha', icon: '\u{1F553}' },
      { id: 'morning', text: 'Ertalab', icon: '\u{1F305}' },
      { id: 'noon', text: 'Tushda', icon: '\u2600\uFE0F' },
      { id: 'evening', text: 'Kechqurun', icon: '\u{1F306}' },
      { id: 'night', text: 'Kechasi', icon: '\u{1F319}' },
      { id: 'always', text: 'Doim', icon: '\u267E\uFE0F' },
      { id: 'never', text: 'Hech qachon', icon: '\u{1F6AB}' },
      { id: 'what_time', text: 'Soat necha bo\u02bbldi?', icon: '\u{1F55B}' },
      { id: 'hurry', text: 'Shoshiling', icon: '\u{1F3C3}' },
      { id: 'slowly', text: 'Sekin', icon: '\u{1F40C}' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'questions',
    title: 'Savollar',
    icon: '\u2753',
    items: [
      { id: 'what', text: 'Nima?', icon: '\u2753' },
      { id: 'who', text: 'Kim?', icon: '\u{1F464}' },
      { id: 'where', text: 'Qayerda?', icon: '\u{1F4CD}' },
      { id: 'when', text: 'Qachon?', icon: '\u23F0' },
      { id: 'why', text: 'Nega?', icon: '\u{1F914}' },
      { id: 'how', text: 'Qanday?', icon: '\u{1F501}' },
      { id: 'how_much', text: 'Qancha?', icon: '\u{1F522}' },
      { id: 'which', text: 'Qaysi biri?', icon: '\u{1F500}' },
      { id: 'can_i', text: 'Mumkinmi?', icon: '\u{1F64B}' },
      { id: 'whats_wrong', text: 'Nima bo\u02bbldi?', icon: '\u{1F628}' },
      { id: 'where_go', text: 'Qayerga ketyapmiz?', icon: '\u{1F6E3}\uFE0F' },
    ],
  },

  /* ---------------------------------------------------- */
  {
    id: 'answers',
    title: 'Qisqa javoblar',
    icon: '\u{1F4AD}',
    items: [
      { id: 'ok', text: 'Mayli', icon: '\u{1F44C}' },
      { id: 'good_a', text: 'Yaxshi', icon: '\u{1F44D}' },
      { id: 'bad_a', text: 'Yomon', icon: '\u{1F44E}' },
      { id: 'a_lot', text: 'Ko\u02bbp', icon: '\u{1F4C8}' },
      { id: 'a_little', text: 'Oz', icon: '\u{1F90F}' },
      { id: 'i_know', text: 'Bilaman', icon: '\u{1F4A1}' },
      { id: 'dont_know', text: 'Bilmayman', icon: '\u{1F937}' },
      { id: 'i_want', text: 'Xohlayman', icon: '\u{1F64C}' },
      { id: 'dont_want', text: 'Xohlamayman', icon: '\u{1F645}' },
      { id: 'finished_a', text: 'Bo\u02bbldi', icon: '\u2714\uFE0F' },
      { id: 'again_a', text: 'Yana', icon: '\u{1F501}' },
      { id: 'wrong', text: 'Noto\u02bbg\u02bbri', icon: '\u274C' },
      { id: 'right_a', text: 'To\u02bbg\u02bbri', icon: '\u2705' },
    ],
  },

  {
    id: 'uzsl50',
    title: 'Imo-ishora tili (UzSL)',
    icon: '\u{1F91F}',
    items: [
      { id: 'uz_assalomu_alaykum', text: 'Assalomu alaykum', icon: '👋' },
      { id: 'uz_bahor', text: 'Bahor', icon: '🌼' },
      { id: 'uz_birga', text: 'Birga', icon: '👫' },
      { id: 'uz_bosh', text: 'Bo\'sh', icon: '🤟' },
      { id: 'uz_bosh_kiyim', text: 'Bosh kiyim', icon: '🎩' },
      { id: 'uz_boshlanishi', text: 'Boshlanishi', icon: '▶️' },
      { id: 'uz_bozor', text: 'Bozor', icon: '🛒' },
      { id: 'uz_eshik', text: 'Eshik', icon: '🚪' },
      { id: 'uz_futbol', text: 'Futbol', icon: '⚽' },
      { id: 'uz_iltimos', text: 'Iltimos', icon: '🤝' },
      { id: 'uz_internet', text: 'Internet', icon: '📶' },
      { id: 'uz_javob', text: 'Javob', icon: '💬' },
      { id: 'uz_jismoniy_tarbiya', text: 'Jismoniy tarbiya', icon: '🏃' },
      { id: 'uz_karam', text: 'Karam', icon: '🥬' },
      { id: 'uz_kartoshka', text: 'Kartoshka', icon: '🥔' },
      { id: 'uz_kichik', text: 'Kichik', icon: '🤏' },
      { id: 'uz_kitob', text: 'Kitob', icon: '📖' },
      { id: 'uz_koprik', text: 'Ko\'prik', icon: '🤟' },
      { id: 'uz_likopcha', text: 'Likopcha', icon: '🍽️' },
      { id: 'uz_maktab', text: 'Maktab', icon: '🏫' },
      { id: 'uz_mehmonxona', text: 'Mehmonxona', icon: '🏨' },
      { id: 'uz_mehribon', text: 'Mehribon', icon: '💝' },
      { id: 'uz_metro', text: 'Metro', icon: '🚇' },
      { id: 'uz_musiqa', text: 'Musiqa', icon: '🎵' },
      { id: 'uz_osimlik_yogi', text: 'O\'simlik yog\'i', icon: '🤟' },
      { id: 'uz_oynash', text: 'O\'ynash', icon: '🤟' },
      { id: 'uz_ochish', text: 'Ochish', icon: '🔓' },
      { id: 'uz_ot', text: 'Ot', icon: '🐎' },
      { id: 'uz_ovqat_tayyorlash', text: 'Ovqat tayyorlash', icon: '🍳' },
      { id: 'uz_oxiri', text: 'Oxiri', icon: '🏁' },
      { id: 'uz_poezd', text: 'Poezd', icon: '🚆' },
      { id: 'uz_pomidor', text: 'Pomidor', icon: '🍅' },
      { id: 'uz_qidirish', text: 'Qidirish', icon: '🔍' },
      { id: 'uz_qish', text: 'Qish', icon: '❄️' },
      { id: 'uz_qoziqorin', text: 'Qo\'ziqorin', icon: '🤟' },
      { id: 'uz_qor', text: 'Qor', icon: '☃️' },
      { id: 'uz_qorongi', text: 'Qorong\'i', icon: '🤟' },
      { id: 'uz_quyon', text: 'Quyon', icon: '🐰' },
      { id: 'uz_restoran', text: 'Restoran', icon: '🍽️' },
      { id: 'uz_sariyog', text: 'Sariyog\'', icon: '🤟' },
      { id: 'uz_shokolad', text: 'Shokolad', icon: '🍫' },
      { id: 'uz_sovun', text: 'Sovun', icon: '🧼' },
      { id: 'uz_stakan', text: 'Stakan', icon: '🥛' },
      { id: 'uz_televizor', text: 'Televizor', icon: '📺' },
      { id: 'uz_tosh', text: 'Tosh', icon: '🪨' },
      { id: 'uz_toza', text: 'Toza', icon: '✨' },
      { id: 'uz_turish', text: 'Turish', icon: '🧍' },
      { id: 'uz_yomgir', text: 'Yomg\'ir', icon: '🤟' },
      { id: 'uz_yopish', text: 'Yopish', icon: '🔒' },
      { id: 'uz_yordam_berish', text: 'Yordam berish', icon: '🙋' },
    ],
  },
  /* ---------------------------------------------------- */
  {
    id: 'work',
    title: 'Maktab va ish',
    icon: '\u{1F4DA}',
    items: [
      { id: 'school', text: 'Maktab', icon: '\u{1F3EB}' },
      { id: 'lesson', text: 'Dars', icon: '\u{1F4D3}' },
      { id: 'homework', text: 'Uyga vazifa', icon: '\u{1F4DD}' },
      { id: 'question_q', text: 'Savolim bor', icon: '\u{1F64B}' },
      { id: 'repeat_lesson', text: 'Qayta tushuntiring', icon: '\u{1F501}' },
      { id: 'understand_not', text: 'Tushunmayapman', icon: '\u2753' },
      { id: 'break', text: 'Tanaffus kerak', icon: '\u23F8\uFE0F' },
      { id: 'work_w', text: 'Ish', icon: '\u{1F4BC}' },
      { id: 'computer', text: 'Kompyuter kerak', icon: '\u{1F4BB}' },
      { id: 'paper', text: 'Qog\u02bboz va ruchka', icon: '\u270F\uFE0F' },
      { id: 'finished_w', text: 'Bajardim', icon: '\u2705' },
      { id: 'help_w', text: 'Yordam kerak', icon: '\u{1F91D}' },
    ],
  },
];

/* ------------------------------------------------------------
   ALIFBO
   Yangi o'zbek lotin alifbosi — 28 harf + tutuq belgisi.
   (O'RQ-1184-son qonun, 2026-yil 21-oktyabr; 2027-yil 22-apreldan.)
   "old" ustuni — amaldagi yozuvda chiqarish uchun moslik jadvali.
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

/** Harf identifikatori -> chiqariladigan belgi */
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

/* ------------------------------------------------------------
   SO'Z BASHORATI UCHUN BAZAVIY RO'YXAT
   Klaviaturada yozilayotgan so'zni taxmin qilish uchun ishlatiladi.
   Bu yerga lug'atdagi iboralarning so'zlari ham avtomatik qo'shiladi,
   ustiga foydalanuvchi o'zi yozgan so'zlar ham o'rganiladi.
   ------------------------------------------------------------ */
const COMMON_WORDS = `
men sen u biz siz ular meni senga unga bizga sizga ularga mening sening uning bizning sizning
bu shu o'sha ana mana hamma har bir ikki uch to'rt besh olti yetti sakkiz to'qqiz o'n yuz ming
ha yo'q mayli albatta balki ehtimol shart kerak mumkin kerakmas
va ham lekin ammo yoki agar chunki shuning uchun keyin avval hozir endi yana boshqa
bor yo'q bo'ldi bo'ladi bo'lmaydi qildim qiling qilaman qilmayman
bering ber olib kel keting keling turing o'tiring yoting qarang eshiting gapiring
rahmat iltimos kechirasiz salom xayr marhamat
suv non ovqat choy sut osh sho'rva go'sht meva sabzavot tuz shakar
dori shifokor hamshira shifoxona kasal og'riq isitma yo'tal nafas
bosh ko'z quloq burun og'iz tish til tomoq bo'yin yelka qo'l barmoq ko'krak qorin bel oyoq tizza
ona ota aka uka opa singil bola farzand xotin er buvi bobo oila do'st qo'shni
uy xona eshik deraza stol stul karavot yostiq ko'rpa chiroq telefon televizor kompyuter
bugun ertaga kecha hozir keyin tong tush kech kecha soat kun hafta oy yil
yaxshi yomon katta kichik yangi eski issiq sovuq baland past tez sekin oson qiyin
xursand xafa charchagan qo'rqqan jahli tinch sog'lom kasal och to'q
nima kim qayer qachon nega qanday qancha qaysi
yordam kerak xohlayman xohlamayman bilaman bilmayman tushundim tushunmadim
ketmoqchiman kelmoqchiman uxlamoqchiman yemoqchiman ichmoqchiman
hojatxona yuvinish kiyim kiyinish tozalash
men yaxshiman men yomonman rahmat sizga iltimos yordam bering
maktab dars kitob daftar ruchka qog'oz o'qituvchi o'quvchi vazifa savol javob
ish pul do'kon bozor mashina taksi avtobus ko'cha yo'l
ochiq yopiq yoqing o'chiring bering oling qo'ying olib keting
`
  .trim()
  .split(/\s+/);

/** Bashorat uchun so'zlar to'plami: bazaviy ro'yxat + lug'atdagi so'zlar */
export function baseWordList() {
  const set = new Set();
  for (const w of COMMON_WORDS) {
    const c = w.toLowerCase().trim();
    if (c.length > 1) set.add(c);
  }
  for (const p of allPhrases()) {
    for (const w of p.text.toLowerCase().split(/[^\p{L}\u02bb'\u2018]+/u)) {
      if (w.length > 1) set.add(w);
    }
  }
  return [...set];
}
