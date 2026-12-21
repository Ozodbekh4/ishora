/* ============================================================
   keyboard.js — ekran klaviaturasi va so'z bashorati
   ------------------------------------------------------------
   Nega kerak: ishoralar faqat eng ko'p ishlatiladigan iboralarni
   qoplaydi. Ism, joy nomi, kutilmagan so'z — bularni ishora bilan
   berib bo'lmaydi. Klaviatura shu bo'shliqni to'ldiradi va
   "istalgan so'zni ayta olish" imkonini beradi.

   So'z bashorati uch manbadan ishlaydi:
     1. bazaviy ro'yxat (vocabulary.js)
     2. foydalanuvchi ilgari yozgan so'zlar (chastota bo'yicha)
     3. so'zdan keyin kelgan so'zlar (bigramma) — "keyingi so'z" taklifi
   O'rganilgan narsa faqat shu qurilmada saqlanadi.
   ============================================================ */

import { ALPHABET, baseWordList } from './vocabulary.js';

const LS_KEY = 'ishora.words';
const MAX_LEARNED = 1200;

/* ---------- o'rganilgan so'zlar ---------- */

function loadLearned() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    return { freq: raw.freq || {}, next: raw.next || {} };
  } catch (e) {
    return { freq: {}, next: {} };
  }
}

function saveLearned(data) {
  try {
    // ro'yxat cheksiz o'smasin: kam ishlatilganlarini olib tashlaymiz
    const entries = Object.entries(data.freq);
    if (entries.length > MAX_LEARNED) {
      entries.sort((a, b) => b[1] - a[1]);
      data.freq = Object.fromEntries(entries.slice(0, MAX_LEARNED));
    }
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch (e) {
    /* xotira to'la bo'lishi mumkin — ishlashga xalal bermaydi */
  }
}

/* ============================================================
   KLAVIATURA
   ============================================================ */

export class Keyboard {
  /**
   * @param {object} o
   *  container  — klaviatura joylashadigan element
   *  getText    — joriy matnni qaytaruvchi funksiya
   *  setText    — matnni o'rnatuvchi funksiya
   *  onSpeak    — ovozga chiqarish
   *  getScript  — 'new' | 'old'
   *  t          — tarjima funksiyasi
   */
  constructor(o) {
    this.o = o;
    this.learned = loadLearned();
    this.base = baseWordList();
    this.page = 'letters'; // 'letters' | 'numbers'
    this.el = null;
  }

  /* ---------- so'z bashorati ---------- */

  /** Matn oxiridagi tugallanmagan so'z */
  currentWord() {
    const txt = this.o.getText();
    const m = txt.match(/([\p{L}\u02bb']+)$/u);
    return m ? m[1] : '';
  }

  /** Oxirgi tugagan so'z (keyingi so'z taklifi uchun) */
  previousWord() {
    const txt = this.o.getText();
    const m = txt.match(/([\p{L}\u02bb']+)[\s.,!?]+$/u);
    return m ? m[1].toLowerCase() : '';
  }

  suggestions() {
    const part = this.currentWord().toLowerCase();
    const freq = this.learned.freq;

    if (!part) {
      // so'z boshlanmagan: oldingi so'zdan keyin nima kelgani bo'yicha
      const prev = this.previousWord();
      const nx = prev && this.learned.next[prev];
      if (nx) {
        return Object.entries(nx)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map((x) => x[0]);
      }
      return Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map((x) => x[0]);
    }

    const seen = new Set();
    const hits = [];
    const push = (w, score) => {
      if (w === part || seen.has(w)) return;
      seen.add(w);
      hits.push({ w, score });
    };

    for (const w in freq) if (w.startsWith(part)) push(w, 1000 + freq[w]);
    for (const w of this.base) if (w.startsWith(part)) push(w, 100 - w.length);

    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 5).map((h) => h.w);
  }

  /** Yozilgan so'zlarni eslab qolish */
  learn(text) {
    const words = text
      .toLowerCase()
      .split(/[^\p{L}\u02bb']+/u)
      .filter((w) => w.length > 1);
    let prev = null;
    for (const w of words) {
      this.learned.freq[w] = (this.learned.freq[w] || 0) + 1;
      if (prev) {
        this.learned.next[prev] = this.learned.next[prev] || {};
        this.learned.next[prev][w] = (this.learned.next[prev][w] || 0) + 1;
      }
      prev = w;
    }
    saveLearned(this.learned);
  }

  /* ---------- matnga yozish ---------- */

  insert(ch) {
    this.o.setText(this.o.getText() + ch);
    this.refreshSuggestions();
  }

  backspace() {
    this.o.setText(Array.from(this.o.getText()).slice(0, -1).join(''));
    this.refreshSuggestions();
  }

  space() {
    const txt = this.o.getText();
    if (txt && !/\s$/.test(txt)) {
      const w = this.currentWord();
      if (w.length > 1) this.learn(w);
      this.o.setText(txt + ' ');
    }
    this.refreshSuggestions();
  }

  /** Taklif qilingan so'zni qo'yish */
  complete(word) {
    const txt = this.o.getText();
    const part = this.currentWord();
    const base = part ? txt.slice(0, txt.length - part.length) : txt;
    const sep = !part && base && !/\s$/.test(base) ? ' ' : '';
    this.o.setText(base + sep + word + ' ');
    this.learn(word);
    this.refreshSuggestions();
  }

  /* ---------- chizish ---------- */

  render(container) {
    this.el = container;
    const t = this.o.t;
    const script = this.o.getScript();

    const letters = ALPHABET.map((l) => {
      const ch = script === 'old' ? l.old : l.neu;
      const alt = script === 'old' ? l.neu : l.old;
      return `<button class="kb-key" data-ch="${esc(ch)}" aria-label="${esc(ch)}">
        <span class="kb-main">${esc(ch)}</span>${
          alt !== ch ? `<span class="kb-alt">${esc(alt)}</span>` : ''
        }</button>`;
    }).join('');

    const digits = '0123456789'
      .split('')
      .map((d) => `<button class="kb-key" data-ch="${d}"><span class="kb-main">${d}</span></button>`)
      .join('');
    const puncts = ['.', ',', '?', '!', '-', ':', ';', '(', ')', '"']
      .map(
        (p) =>
          `<button class="kb-key" data-ch="${esc(p)}"><span class="kb-main">${esc(p)}</span></button>`
      )
      .join('');

    container.innerHTML = `
      <div class="kb-suggest" id="kbSuggest" role="listbox" aria-label="${esc(t('kb.suggest'))}"></div>

      <div class="kb-grid" id="kbGrid">${this.page === 'letters' ? letters : digits + puncts}</div>

      <div class="kb-actions">
        <button class="btn kb-wide" data-act="page">${esc(
          this.page === 'letters' ? '123' : 'ABC'
        )}</button>
        <button class="btn kb-wide kb-space" data-act="space">${esc(t('text.space'))}</button>
        <button class="btn kb-wide" data-act="back"><span aria-hidden="true">\u232B</span></button>
        <button class="btn btn-primary kb-wide" data-act="speak"><span aria-hidden="true">\u{1F50A}</span> ${esc(
          t('text.speak')
        )}</button>
      </div>
      <p class="hint">${esc(t('kb.hint'))}</p>
    `;

    container.querySelectorAll('[data-ch]').forEach((b) =>
      b.addEventListener('click', () => this.insert(b.dataset.ch))
    );
    container.querySelectorAll('[data-act]').forEach((b) =>
      b.addEventListener('click', () => {
        const a = b.dataset.act;
        if (a === 'space') this.space();
        else if (a === 'back') this.backspace();
        else if (a === 'speak') {
          const w = this.currentWord();
          if (w.length > 1) this.learn(w);
          this.o.onSpeak();
        } else if (a === 'page') {
          this.page = this.page === 'letters' ? 'numbers' : 'letters';
          this.render(container);
        }
      })
    );

    this.refreshSuggestions();
  }

  refreshSuggestions() {
    if (!this.el) return;
    const box = this.el.querySelector('#kbSuggest');
    if (!box) return;
    const list = this.suggestions();
    if (!list.length) {
      box.innerHTML = `<span class="kb-suggest-empty">${esc(this.o.t('kb.typeHint'))}</span>`;
      return;
    }
    box.innerHTML = list
      .map((w) => `<button class="kb-sug" data-w="${esc(w)}">${esc(w)}</button>`)
      .join('');
    box.querySelectorAll('[data-w]').forEach((b) =>
      b.addEventListener('click', () => this.complete(b.dataset.w))
    );
  }
}

function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}
