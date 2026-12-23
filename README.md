# Ishora → Matn

Qo'l ishoralarini **matnga va ovozga** aylantiruvchi veb-ilova. Gapirish imkoniyati cheklangan odamlar uchun muloqot vositasi.

- Kameradan boshqa hech narsa kerak emas — server, hisob, internet talab qilinmaydi
- **Oflayn ishlaydi** (PWA — telefonga ilova sifatida o'rnatiladi)
- **26 ta oddiy ishora darhol ishlaydi** — o'rgatish shart emas (jami 36 ta). Bular shu ilova uchun o'ylab topilgan, **rasmiy UzSL emas**
- **UzSL rejimi** — 50 ta haqiqiy o'zbek imo-ishorasi, har biri video bilan (birinchi ekrandagi tugma)
- **266 ta tayyor ibora** 14 guruhda + ekran klaviaturasi (istalgan so'zni yozish)
- Ishoralar **foydalanuvchining o'ziga o'rgatiladi** — standart imo-ishora bilish shart emas
- Bir va **ikki qo'lli** ishoralar, qimirlamaydigan va harakatli ishoralar
- Barcha ma'lumotlar **faqat qurilmada** saqlanadi

---

## 1. Tez ishga tushirish

Kamera xavfsizlik sababli faqat `https://` yoki `localhost` manzilida ochiladi. Faylni to'g'ridan-to'g'ri ikki marta bosib ochsangiz (`file://`), kamera **ishlamaydi**.

### Kompyuterda

```bash
cd ishora
python3 -m http.server 8000
```

Brauzerda oching: **http://localhost:8000**

Windows'da `ishga-tushirish.bat`, Linux/macOS'da `./ishga-tushirish.sh` faylini ishlatsangiz ham bo'ladi.

### Telefonda

Telefon uchun loyihani `https` manzilga qo'yish kerak. Eng oson yo'l — GitHub Pages (bepul):

1. GitHub'da yangi ombor (repository) oching
2. Loyihadagi barcha fayllarni yuklang
3. `Settings → Pages → Branch: main / root → Save`
4. 1–2 daqiqadan keyin `https://foydalanuvchi.github.io/ombor-nomi/` manzili tayyor bo'ladi
5. Telefonda shu manzilni oching → brauzer menyusidan **"Bosh ekranga qo'shish"**

Shundan keyin ilova oflayn ham ishlaydi.

---

## 2. Birinchi qadamlar

1. **Kamerani yoqing** va ruxsat bering
2. **O'rgatish** bo'limiga o'ting (yoki Lug'atdagi ibora yonidagi "Yozib olish" tugmasini bosing)
3. Ishora turini tanlang:
   - **Qimirlamaydigan** — qo'l bir holatda turadi (ko'pchilik ishoralar shunday)
   - **Harakatli** — qo'l harakat qiladi (masalan "xayr" — silkitish)
4. Sanoqdan keyin ishorani ko'rsating. Qimirlamaydigan uchun 18 ta namuna, harakatli uchun 3 ta takror olinadi
5. Saqlang va darhol sinab ko'ring

**10–15 ta ibora o'rgatilgandan keyin** ilova amalda foydali bo'ladi.

### Ketma-ket o'rgatish (tezroq yo'l)

**O'rgatish** bo'limining yuqorisida "Ketma-ket o'rgatish" bor. Guruhni tanlaysiz → ilova ro'yxat bo'ylab o'zi yuradi: iborani ko'rsatadi, sanaydi, yozib oladi, saqlaydi va keyingisiga o'tadi. Har bir ishora uchun alohida tugma bosish shart emas — bitta ishora ~12 soniya.

Yoqmagan ishorani **O'tkazib yuborish** bilan tashlab ketasiz, istalgan paytda **To'xtatish** bosasiz.

### Maslahatlar

- Qo'l **to'liq kadrda** bo'lsin
- Yorug'lik yuzga emas, **qo'lga** tushsin; orqa fon sodda bo'lsa yaxshi
- Har bir namunani **biroz boshqacha burchakda** ko'rsating — shunda model moslashuvchan bo'ladi
- Ishoralar **bir-biridan sezilarli farq qilsin**. O'xshash bo'lsa, ilova ogohlantiradi
- Foydalanuvchi bajara oladigan harakatni tanlang — standart imo-ishora shart emas

---

## 3. Bo'limlar

| Bo'lim | Vazifasi |
|---|---|
| **UzSL ishoralari** | 50 ta haqiqiy ishora, har birining videosi bor |
| **Oddiy ishoralar** | O'rgatishsiz ishlaydigan 36 ta ishora (ilovaning o'ziniki, UzSL emas). Ma'nosini o'zgartirish mumkin |
| **Lug'at** | 266 ta tayyor ibora 14 guruhda. Har biriga ishora biriktiriladi. Yangi ibora ham qo'shsa bo'ladi |
| **Tezkor** | Katta tugmalar — kamera ishlamasa yoki shoshilinch holatda bir teginishda ishlaydi |
| **Klaviatura** | **Istalgan so'zni yozish** — so'z bashorati bilan. Lug'atda yo'q so'z, ism, joy nomi uchun |
| **Alifbo** | Daktil (harflab yozish) — qo'l bilan harflash |
| **O'rgatish** | Ishora yozib olish ustasi va **ketma-ket rejim** |
| **Sozlamalar** | Aniqlik, qulaylik, ovoz, foydalanuvchilar, standart baza, zaxira nusxa |

### Bazaviy ishoralar — darhol ishlaydi

Ilovani birinchi marta ochganda ham **26 ta ishora ishlab turadi**, hech narsa o'rgatmasdan. Yana 10 tasi o'chirilgan holda keladi — kerak bo'lsa yoqasiz. Jami **36 ta**.

| Barmoqlar | Tepaga | Pastga | Yonga |
|---|---|---|---|
| Ochiq kaft | Salom | *Pastga qo'ying* | Xayr |
| Musht | To'xtang | — | *Kutib turing* |
| Bosh barmoq | Ha | Yo'q | Bilmayman |
| Ko'rsatkich | Suv bering | Shu yerim og'riyapti | U yoqqa |
| Jimjiloq | Sovqotdim | *Kichik hojat* | — |
| Ikki barmoq | Ovqat bering | *O'tirmoqchiman* | *Yurmoqchiman* |
| Uch barmoq | Hojatxonaga olib boring | — | — |
| To'rt barmoq | Dori bering | *Yetarli, to'xtating* | — |
| Bosh barmoq + ko'rsatkich | Shifokor chaqiring | — | *Telefon kerak* |
| Bosh barmoq + jimjiloq | Qo'ng'iroq qiling | — | *Oilamni chaqiring* |
| Bosh barmoq + 2 barmoq | Uxlamoqchiman | — | — |
| Ko'rsatkich + jimjiloq | Og'riyapti | *Yomonman* | — |
| Halqa (uchlari tegadi) | Yaxshiman | — | — |

**Ikki qo'l bilan:** Yordam bering! · Charchadim · Yordam kerak · Tushunmadim · Juda yaxshi, rahmat · Yozib bering · Tez yordam chaqiring · *Kiyinishim kerak*

**Harakatli:** kaftni silkitish → Xayr, ko'rishguncha

*(Kursiv bilan yozilganlari boshlang'ich holatda o'chirilgan.)*

**Har birining ma'nosini o'zgartirish mumkin** — "Bazaviy" bo'limida matn maydoniga yangi iborani yozasiz. Keraksizini o'chirib qo'yasiz.

#### Qanday ishlaydi: imzo bo'yicha moslashtirish

Har bir qo'l holati bitta **imzoga** aylantiriladi:

```
qaysi barmoqlar ochiq  +  qo'l qayerga qaragan
  01000              -        up           =  faqat ko'rsatkich, tepaga
```

Imzo jadvaldan qidiriladi. Shu sababli **chalkashuv bo'lishi mumkin emas** — bitta holat faqat bitta ishoraga to'g'ri keladi. Yangi ishora qo'shish ham oson: jadvalga bitta qator qo'shiladi.

**Muhim himoya:** har bir barmoq *aniq* ochiq yoki *aniq* yopiq bo'lishi shart. Bo'sh osilgan qo'lda barmoqlar yarim bukilgan bo'ladi — bunday holat **rad etiladi**. Aks holda odam qo'lini shunchaki tushirib turganda ilova so'z aytib yuborardi; gapira olmaydigan odam uchun bu eng xavfli xato.

#### Nega bular namuna emas, qoida?

O'rgatilgan ishoralar KNN bilan ishlaydi — yozib olingan namunaga o'xshashlik o'lchanadi. Bu aniq, lekin namuna kimning qo'lidan olingan bo'lsa, o'shanga moslashadi.

Bazaviy ishoralar hammaga ishlashi kerak, shuning uchun ular **geometrik qoidaga** asoslanadi: har bir barmoqning bo'g'imdagi burchagi, bosh barmoq yo'nalishi, barmoq uchlari orasidagi masofa, kaft normali. Bu o'lchovlar qo'lning kattaligiga, kameragacha masofaga va teri rangiga bog'liq emas.

Qoidalar qo'lning kinematik modelida va ilovaning o'zida sinovdan o'tkazilgan: barcha holatlar to'g'ri tanildi, nuqtalarga ±0.012 shovqin qo'shilganda hammasi 88%dan yuqori, qo'l ±25° burilganda hammasi to'g'ri. Bo'sh osilgan va yarim ochiq qo'l hech qanday ishora deb tanilmaydi.

Silkitishni aniqlashda qo'lning **siljish kengligi** o'lchanadi, faqat yo'nalish almashuvi emas: qo'l titrashi ham yo'nalishni tez-tez almashtiradi, lekin joyidan deyarli siljimaydi. Busiz titroq qo'l doimo "Xayr" deb o'qilardi.

**Cheklov:** qoida bilan faqat bir-biridan aniq farq qiladigan ishoralarni ajratish mumkin. Nozik farqli ishoralar uchun o'rgatish rejimi kerak.

#### O'rgatilgan ishora doim ustun

Agar siz biror shaklni o'zingiz yozib olsangiz, o'sha shakl ko'rsatilganda **sizning ma'noyingiz** chiqadi, bazaviy ma'no emas. Bazaviy ishora faqat mos keladigan o'rgatilgan ishora topilmaganda ishlaydi.

### Lug'atdagi "Imo-ishora tili (UzSL)" guruhi

Lug'atga 50 ta so'zdan iborat alohida guruh qo'shilgan — ular `uzslr-isolated-dynamic` loyihasidagi 50 ta ishoraga mos keladi: *assalomu alaykum, iltimos, yordam berish, kitob, maktab, bozor, qor, poezd…*

Har birining videosi **Sozlash → UzSL ishoralari** bo'limida. Boshqa so'zlarni rasmiy lug'atdan ko'ring: [imo-ishora.uz](https://imo-ishora.uz)

Agar UzSL rejimini yoqsangiz, bu so'zlarni ishora bilan **o'rgatmasdan ham** tanish mumkin — lekin u rejim yuzni talab qiladi (pastga qarang).

### Rasmiy UzSL lug'ati — imo-ishora.uz

Ilova ishorani yozib olish oynasidan va Yordam bo'limidan **imo-ishora.uz** saytiga havola beradi. Bu o'zbek imo-ishora tilining rasmiy onlayn lug'ati: 2000+ so'z, har biri video bilan, 20 ta toifada (shu jumladan **Şifoxona** va **Tez-tez ishlatiladigan sözlar** — bizning maqsadimizga eng mos ikkitasi).

Lug'at Toshkent shahar **"SHAROIT PLYUS"** nogironlar jamoat birlashmasiga tegishli, FESF dasturchiligida. U lingvistlar, karlar hamjamiyati yetakchilari va imo-ishora tili olimlari bilan birgalikda tuzilgan.

**Nega bu muhim:** ilova foydalanuvchiga o'z ishorasini o'ylab topishga ruxsat beradi — bu qo'l imkoniyati cheklanganlar uchun zarur. Lekin imkoni bo'lsa, **haqiqiy UzSL ishorasini** o'rgangan yaxshiroq: shunda foydalanuvchini boshqa odamlar ham tushunadi, faqat ilova emas.

**Lug'at bo'limi:** 1557 ta so'z ilovaning o'zida (`js/lugat.txt`), videolari lug'at serveridan ochiladi (internet kerak). Loyiha egasining aytishicha, foydalanishga ruxsat olingan; materiallar egasi — © SHAROIT PLYUS, imoishora.uz@gmail.com. Bu videolardan model o'rgatilgan (`models/lugat.onnx`, 1454 xil so'z).

**Lug'at modelining aniqligi** (model ko'rmagan videolarda): xuddi shu odam — birinchi o'rinda 45%, birinchi 5 talikda 66%; o'sha so'zni boshqa odam ko'rsatganda — 30% va 55%. O'rgatishda atigi ikki surdotarjimon bor, sun'iy avatar videolarida 7 tadan 0 topilgan. Shuning uchun ilova so'zni o'zi yozib yubormaydi, doim 5 ta variant ko'rsatadi. Shifokor, huquq kabi muhim joyda faqat shunga tayanib bo'lmaydi.

### UzSL rejimi — 50 ta haqiqiy imo-ishora

Ixtiyoriy rejim. Yoqilsa, ilova **50 ta o'zbek imo-ishora tili belgisini** taniydi: *assalomu alaykum, iltimos, yordam berish, kitob, maktab, bozor, qor, poezd…* (to'liq ro'yxat ilovaning "Yordam" bo'limida).

**Manba.** Model quyidagi ilmiy loyihadan olingan — **muallifning ruxsati bilan**:

> *Vision-Based Isolated Dynamic Uzbek Sign Language (UzSL) Recognition with Manual and Non-Manual Features for Real-Time Applications*
> https://github.com/akkomron/uzslr-isolated-dynamic

PyTorch modeli ONNX formatiga o'tkazildi va brauzerda `onnxruntime-web` orqali ishlaydi — server kerak emas.

**O'tkazish tekshirilgan:**
- Qayta ishlash kodi asl nusxaga **aynan teng** (farq 0.000, NaN li kirishlarda ham)
- ONNX chiqishi PyTorch bilan **3.6×10⁻⁷** aniqlikda mos, 20/20 bir xil javob
- Brauzerda bir bashorat **~16 ms**

**Cheklovlar — muhim:**

| | |
|---|---|
| **Yuz kerak** | Model kirishidagi 118 nuqtadan 76 tasi yuz (lab, ko'z, burun). Imo-ishora tilida yuz ifodasi grammatik ma'no tashiydi. **Yuz ko'rinmasa model ishlamaydi** — karavotda yotgan yoki niqob taqqan foydalanuvchi uchun yaramaydi |
| **~48 MB** | Holistic (26 MB) + ONNX Runtime (14 MB) + model (7 MB). Faqat rejim yoqilganda yuklanadi, keyin keshlanadi |
| **Og'irroq** | Holistic yuz + tana + ikki qo'lni kuzatadi — oddiy rejimdan ancha ko'p resurs talab qiladi |
| **87% aniqlik** | Muallifning sinov to'plamida. Bizning sinovda (muallifning 50 ta klipi, telefon tezligiga qarab) 31–33 tasi birinchi o'rinda, 39–45 tasi birinchi uchtalikda chiqdi; 2–5 tasi ishonch bilan xato yozildi. Kliplar kompyuterda yaratilgan avatar, haqiqiy odamda sinalmagan. Boshqa odamda va boshqa yorug'likda pasayadi. Ayrim so'zlar zaif: `internet` f1=0.29, `bozor` f1=0.50 |
| **Lug'at boshqacha** | 50 ta so'z umumiy/o'quv lug'ati. Kundalik ehtiyoj so'zlari (suv, og'riq, dori, hojatxona) unda **yo'q** |

Shuning uchun UzSL rejimi asosiy rejimni **almashtirmaydi** — yonida turadi. Asosiy rejim yengil, tez va yuzni talab qilmaydi.

Ishonch 55% dan past bo'lsa so'z matnga **yozilmaydi** — noto'g'ri so'z aytilgandan ko'ra hech narsa aytmagan yaxshiroq.

### Uch qatlamli qamrov

Loyiha "hamma so'zga ishora" tamoyilida qurilmagan — bu na texnik, na insoniy jihatdan imkonsiz. Buning o'rniga:

| Qatlam | Nima qoplaydi | Tezligi |
|---|---|---|
| **Bazaviy ishoralar** | 26 ta ibora, o'rgatishsiz | darhol |
| **O'rgatilgan ishoralar** | eng ko'p ishlatiladigan iboralar (216 tagacha) | 1 ishora = 1 ibora |
| **Klaviatura** | **qolgan hamma so'z** | so'z bashorati bilan tez |
| **Daktil** | ism, qisqa so'z | sekin, zaxira usul |

Muloqot vositalari sohasida ma'lum: 200–300 ta asosiy ibora kundalik muloqotning 80%dan ortig'ini qoplaydi. Qolgani — ismlar, aniq narsalar — klaviatura orqali beriladi.

Kamera ostidagi ro'yxatdan **kirish rejimi** tanlanadi: *So'z va iboralar*, *Harflab yozish* yoki *Hammasi*. Bu ishoralar bir-biriga xalaqit bermasligi uchun kerak.

---

## 4. Alifbo haqida

Ilova **yangi o'zbek lotin alifbosi** bilan ishlaydi — 28 harf va tutuq belgisi (OʻRQ-1184-son qonun, 2026-yil 21-oktyabr; 2027-yil 22-apreldan kuchga kiradi):

```
a b ç d e f g ğ h i j k l m n o ö p q r s ş t u v x y z  ʼ
```

`oʻ → ö`, `gʻ → ğ`, `sh → ş`, `ch → ç`, `ng` alohida harf emas.

Alifbo bo'limida **matnni amaldagi yozuvda chiqarish** tugmasi bor — hozirgi hujjatlarga mos kelishi uchun (`ö → oʻ`, `ç → ch` va h.k.).

**Ovoz haqida foydali jihat:** `ö ğ ş ç` harflari turk alifbosi bilan bir xil. Qurilmada o'zbek ovozi bo'lmasa, ilova turk ovozini tanlaydi — u o'zbek matnini ancha to'g'ri o'qiydi.

---

## 5. Sozlamalar

**Qat'iylik** — ishorani qabul qilish chegarasi.
Noto'g'ri so'zlar chiqayotgan bo'lsa → **pasaytiring**.
Ishorani umuman tanimayotgan bo'lsa → **ko'taring**.

**Tasdiqlash uchun kadrlar soni** — ishora necha kadr barqaror tursa qabul qilinadi. Qo'l titrasa, bu sonni **oshiring**.

**Model sifati** — sekin telefonlarda "Yengil"ni tanlang.

**Qulaylik** — matn kattaligi, yuqori kontrast, katta tugmalar, animatsiyani kamaytirish.

**Foydalanuvchilar** — bitta qurilmada bir necha kishi ishlatishi mumkin, har birining o'z ishoralari bo'ladi.

**Zaxira nusxa** — barcha ishoralarni JSON faylga saqlab, boshqa qurilmaga ko'chirish mumkin. Bu muhim: brauzer xotirasi tozalansa ishoralar yo'qoladi, shuning uchun **vaqti-vaqti bilan zaxira oling**.

---

## 5a. Standart baza — yangi foydalanuvchi uchun

Yangi odam saytni ochganda ilova bo'sh bo'lsa, u 216 ta ishorani o'zi yozib olishi kerak — bu jiddiy to'siq. Shuni hal qilish uchun loyihaga **tayyor ishoralar to'plami** qo'shish mumkin.

**Qanday yaratiladi:**

1. Siz (yoki imo-ishora tili mutaxassisi) ishoralarni ketma-ket rejimda yozib oladi
2. Sozlamalar → **"Joriy ishoralardan standart baza yasash"** → `base-model.json` yuklab olinadi
3. Shu faylni loyihaning **ildiziga** (index.html yonига) qo'yasiz va GitHub'ga yuklaysiz
4. Shundan keyin saytni ochgan **har bir yangi odamda** bu ishoralar tayyor turadi

Foydalanuvchining o'z ishorasi ustidan **hech qachon yozilmaydi** — standart baza faqat bo'sh joylarni to'ldiradi. O'ziga to'g'ri kelmaganini qayta yozib oladi.

**Muhim:** bazani **3–5 kishidan** yig'ish kerak. Bitta odamning qo'liga o'rgatilgan model boshqalarda sezilarli yomonroq ishlaydi. Har bir ishtirokchi o'z zaxirasini yuboradi, siz Sozlamalardan ularni ketma-ket **import** qilib, keyin bitta umumiy baza yasaysiz.

---

## 6. Loyiha tuzilishi

```
ishora/
├── index.html                 interfeys tuzilishi
├── manifest.webmanifest       PWA ta'rifi
├── sw.js                      Service Worker (oflayn ishlash)
├── css/style.css              ko'rinish, qulaylik rejimlari
├── base-model.json            ixtiyoriy: tayyor ishoralar to'plami
├── models/                    UzSL modeli (ONNX) va belgilar ro'yxati
├── js/
│   ├── app.js                 interfeys va umumiy mantiq
│   ├── recognizer.js          tanib olish yadrosi (KNN + DTW)
│   ├── builtin.js             bazaviy ishoralar (geometrik qoidalar)
│   ├── uzsl.js                UzSL rejimi (50 ishora, ONNX model)
│   ├── keyboard.js            ekran klaviaturasi va so'z bashorati
│   ├── vocabulary.js          lug'at, alifbo, bashorat so'zlari
│   ├── storage.js             IndexedDB, sozlamalar, zaxira
│   └── i18n.js                tillar
├── icons/                     ilova belgilari
└── vendor/mediapipe/          qo'l nuqtalarini topuvchi model (oflayn uchun)
```

### Tanib olish qanday ishlaydi

1. **MediaPipe Hands** har qo'ldan 21 ta nuqta (bo'g'im) koordinatasini beradi
2. Har bir qo'l uchun mahalliy koordinata tizimi quriladi: markaz — bilak, o'lcham — bilakdan o'rta barmoq asosigacha, o'qlar — kaft yo'nalishi bo'yicha. Natijada **qo'l kattaligi, kameragacha masofa va burilish** natijaga ta'sir qilmaydi
3. Burilish ma'nosi yo'qolmasligi uchun kaft yo'nalishi alohida saqlanadi (*bosh barmoq yuqoriga* va *pastga* — shakli bir xil, ma'nosi har xil)
4. Ikki qo'l uchun **qo'llar orasidagi nisbiy joylashuv** ham hisobga olinadi
5. Tasniflash:
   - qimirlamaydigan ishora → **KNN** (eng yaqin namuna), 143 o'lchovli vektor
   - harakatli ishora → **DTW** (trayektoriyalarni vaqt bo'yicha moslash), 16 kadr × 34 o'lchov
6. Ishora **bir necha kadr ketma-ket** barqaror tanilgandagina qabul qilinadi

Qo'l bir-ikki kadrga yo'qolsa yoki noaniq tanilsa, yig'ilgan ishonch **butunlay yo'qolmaydi** — bu titroq qo'l va yomon yorug'lik uchun muhim.

### Yangi til qo'shish

`js/i18n.js` faylidagi `LANGS` obyektiga yangi kalit qo'shing va `uz` dagi barcha qatorlarni tarjima qiling. Til tanlash ro'yxatida avtomatik paydo bo'ladi.

### Lug'atga ibora qo'shish

`js/vocabulary.js` → `CATEGORIES` → tegishli guruhning `items` ro'yxatiga `{ id, text, icon }` qo'shing. (Interfeysdan ham qo'shsa bo'ladi, lekin kodga yozilgani barcha foydalanuvchilarga tegadi.)

### Fayllarni o'zgartirgandan keyin

`sw.js` ichidagi `CACHE = 'ishora-v1'` nomidagi raqamni oshiring, aks holda brauzer eski nusxani ko'rsatishda davom etadi.

---

## 7. Cheklovlar — buni bilish shart

**Bu vosita shoshilinch va hayot uchun xavfli holatlarda yagona aloqa vositasi bo'lmasligi kerak.** Yorug'lik, kamera, quvvat yoki dastur muammosi bo'lishi mumkin. Yonida doim yozma usul va "Tezkor iboralar" paneli tursin.

- Xato tanish bo'ladi. Matn avtomatik yuborilmaydi — odam ko'rib, keyin ovoz chiqaradi
- Yomon yorug'likda va qo'l qisman to'silganda aniqlik keskin pasayadi
- Bu **imo-ishora tilini tarjima qilmaydi**. Ishora → so'z/ibora darajasida ishlaydi; imo-ishora tilining grammatikasi alohida masala
- Harflab yozish sekin (daqiqasiga ~15–25 harf) — asosiy ish lug'at va klaviatura bilan bajarilishi kerak
- Juda ko'p o'xshash ishora o'rgatilsa aniqlik tushadi. Amalda 100–200 ta aniq farq qiladigan ishora chegara — undan ortig'ini inson ham eslab qola olmaydi
- Model har bir foydalanuvchiga alohida o'rgatiladi; boshqa odam uchun ishlamasligi mumkin

**Eng muhimi:** loyihani foydalanuvchining **o'zi bilan birga** sinang. Qulaylik haqidagi qarorni faqat u aytadi.

---

## 8. Maxfiylik

- Kamera tasviri qurilmadan **chiqmaydi** — hech qayerga yuborilmaydi
- Server, hisob qaydnomasi, ro'yxatdan o'tish yo'q
- Ishoralar brauzerning IndexedDB xotirasida, sozlamalar localStorage'da saqlanadi
- Zaxira nusxa faylini faqat foydalanuvchining o'zi yaratadi va ko'chiradi

---

## 9. Texnik talablar

- Chrome, Edge, Firefox yoki Safari (so'nggi versiyalar)
- Kamera
- WebAssembly SIMD qo'llab-quvvatlanishi (2021-yildan keyingi barcha brauzerlarda bor)
- `https://` yoki `localhost`

## 10. Manbalar va minnatdorchilik

- [MediaPipe Hands / Holistic](https://github.com/google-ai-edge/mediapipe) — Google, Apache 2.0. Loyiha ichida: `vendor/mediapipe/`, `vendor/holistic/`
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) — Microsoft, MIT. Loyiha ichida: `vendor/ort/`
- [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) — SIL Open Font License. Loyiha ichida: `fonts/`
- **[imo-ishora.uz](https://imo-ishora.uz/)** — O'zbek imo-ishora tilining rasmiy lug'ati, Toshkent shahar "SHAROIT PLYUS" nogironlar jamoat birlashmasi. Ilova faqat havola beradi, material ko'chirilmagan
- **[uzslr-isolated-dynamic](https://github.com/akkomron/uzslr-isolated-dynamic)** — UzSL modeli va uning qayta ishlash mantig'i. Muallif ruxsati bilan ishlatilgan. UzSL rejimidan foydalansangiz, iltimos, ularning ishiga havola bering.
