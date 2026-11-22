/* Nanhi Seekh — "buddy": knows the child's name and says kind things.
 *  - First visit: asks "What's your name? तुम्हारा नाम क्या है?" (can skip; tap the name chip to change).
 *  - Every open / refresh: greets by name in English + Hindi (time-of-day aware).
 *  - Every few minutes of use: a short loving message ("You are great, Golu! …").
 *    A playing video is paused while it speaks and resumes right after.
 * Talks to app.js only through window.NS_MEDIA = { pause() → resume(), locked() }.
 */
(() => {
  'use strict';

  const LOVE_EVERY_MIN = 7; // minutes of on-screen use between loving messages

  const store = {
    get(k, d) { try { const v = localStorage.getItem('ns.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch { /* full */ } },
  };
  const getName = () => String(store.get('name', '') || '').trim();
  const clean = (s) => String(s).replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ── voice ───────────────────────────────────────────────────
  const hasTTS = 'speechSynthesis' in window;
  let voices = [];
  const loadVoices = () => { voices = speechSynthesis.getVoices(); };
  if (hasTTS) { loadVoices(); speechSynthesis.addEventListener('voiceschanged', loadVoices); }
  const voiceFor = (lang) => {
    const n = (v) => v.lang.toLowerCase().replace('_', '-');
    return voices.find((v) => n(v) === lang.toLowerCase()) || voices.find((v) => n(v).startsWith(lang.slice(0, 2)));
  };
  /** Speaks the lines in order; resolves when done (or at once without speech). */
  function speak(lines) {
    return new Promise((resolve) => {
      if (!hasTTS) return resolve();
      speechSynthesis.cancel();
      lines.forEach(([text, lang], i) => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang; u.rate = 0.85; u.pitch = 1.15;
        const v = voiceFor(lang); if (v) u.voice = v;
        if (i === lines.length - 1) { u.onend = resolve; u.onerror = resolve; }
        speechSynthesis.speak(u);
      });
    });
  }

  // ── card (greeting / love) ──────────────────────────────────
  function card({ icon, cls = '', en, hi, tap }) {
    document.querySelector('.buddy')?.remove();
    const el = document.createElement('div');
    el.className = 'buddy';
    el.setAttribute('role', 'status');
    el.innerHTML = `<div class="buddy-card">
        <div class="buddy-rays" aria-hidden="true"></div>
        <div class="buddy-icon ${cls}">${icon}</div>
        <p class="buddy-en">${esc(en)}</p>
        <p class="buddy-hi">${esc(hi)}</p>
        <p class="buddy-tap">${tap}</p>
      </div>`;
    document.body.append(el);
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      el.classList.add('out'); setTimeout(() => el.remove(), 250);
    };
    return { el, close };
  }

  function greetingFor(name) {
    const h = new Date().getHours();
    const [en, hi] = h < 12 ? ['Good morning', 'सुप्रभात'] : h < 17 ? ['Good afternoon', 'नमस्ते'] : ['Good evening', 'शुभ संध्या'];
    return {
      en: `${en}, ${name}!`, hi: `${hi} ${name}! आज क्या सीखेंगे?`,
      voice: [[`${en}, ${name}! Welcome back! Let's watch and learn!`, 'en-IN'], [`${hi} ${name}! चलो, आज कुछ नया सीखते हैं!`, 'hi-IN']],
    };
  }

  /** Greets on every open. Speech usually needs a first tap, so the tap that closes the card plays it. */
  function greet() {
    const name = getName();
    if (!name) return;
    const g = greetingFor(name);
    const c = card({ icon: '👋', cls: 'wave', en: g.en, hi: g.hi, tap: 'Tap to start · शुरू करने के लिए छुओ' });
    let voiced = false;
    c.el.addEventListener('click', () => { if (!voiced) speak(g.voice); c.close(); });
    speak(g.voice).then(() => { if (voiced) setTimeout(c.close, 400); });
    setTimeout(() => { voiced = hasTTS && speechSynthesis.speaking; }, 700);
    setTimeout(() => { if (voiced) c.close(); }, 10000);
  }

  // ── loving words every few minutes ──────────────────────────
  // Hindi lines avoid gendered verb endings, so they fit every child.
  const LOVE = [
    ['💖', (n) => `You are great, ${n}!`, (n) => `${n}, तुम कमाल हो!`],
    ['🌟', (n) => `You are a superstar, ${n}!`, (n) => `${n}, तुम तो सुपरस्टार हो!`],
    ['🥰', (n) => `You are so lovely, ${n}!`, (n) => `${n}, तुम्हें बहुत सारा प्यार!`],
    ['🏆', (n) => `I am so proud of you, ${n}!`, (n) => `${n}, हमें तुम पर बहुत गर्व है!`],
    ['🧠', (n) => `You are so smart, ${n}!`, (n) => `${n}, तुम बहुत होशियार हो!`],
    ['🌈', (n) => `You make everyone happy, ${n}!`, (n) => `${n}, तुम्हें देखकर सब खुश हो जाते हैं!`],
    ['🤗', (n) => `Big hug for you, ${n}! Keep learning!`, (n) => `${n}, तुम्हारे लिए एक बड़ी सी झप्पी! ऐसे ही सीखते रहो!`],
  ];
  let lastLove = -1;
  let busy = false;
  async function love() {
    const name = getName();
    if (!name || busy) return false;
    if (window.NS_MEDIA?.locked?.() || document.querySelector('.buddy, dialog[open], #pinModal:not(.hidden)')) return false;
    busy = true;
    let i; do { i = Math.floor(Math.random() * LOVE.length); } while (i === lastLove && LOVE.length > 1);
    lastLove = i;
    const [icon, en, hi] = LOVE[i];
    const resume = window.NS_MEDIA?.pause?.() || (() => {});
    const c = card({ icon, cls: 'heart', en: en(name), hi: hi(name), tap: 'Tap to continue · आगे बढ़ो' });
    let done = false;
    const finish = () => { if (done) return; done = true; c.close(); busy = false; resume(); };
    c.el.addEventListener('click', () => { if (hasTTS) speechSynthesis.cancel(); finish(); });
    setTimeout(finish, 9000);
    await speak([[en(name), 'en-IN'], [hi(name), 'hi-IN']]);
    setTimeout(finish, 600);
    return true;
  }
  // count only time the app is actually on screen
  let used = 0;
  setInterval(() => {
    if (document.hidden || !getName()) return;
    if (++used >= LOVE_EVERY_MIN * 60) love().then((shown) => { used = shown ? 0 : used - 20; }); // busy? try again in 20s
  }, 1000);

  // ── "What's your name?" ─────────────────────────────────────
  function askName(onDone = () => {}) {
    document.querySelector('dialog.namedlg')?.remove();
    const current = getName();
    const d = document.createElement('dialog');
    d.className = 'namedlg';
    d.setAttribute('aria-label', 'Your name');
    d.innerHTML = `<form method="dialog">
        <div class="nd-face" aria-hidden="true">🐥</div>
        <h2>What's your name?</h2>
        <p class="nd-hi">तुम्हारा नाम क्या है?</p>
        <input name="n" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go"
          placeholder="Type your name · अपना नाम लिखो" value="${esc(current)}" aria-label="Your name">
        <button class="nd-go" value="go">Let's watch! ▶</button>
        <button class="nd-skip" value="skip" formnovalidate>${current ? 'Cancel' : 'Skip for now'}</button>
      </form>`;
    document.body.append(d);
    const input = d.querySelector('input');
    d.addEventListener('close', () => {
      const typed = clean(input.value);
      if (d.returnValue === 'go' && typed) {
        store.set('name', typed);
        speak([[`Hello ${typed}! Welcome to Nanhi Seekh!`, 'en-IN'], [`नमस्ते ${typed}! चलो देखते और सीखते हैं!`, 'hi-IN']]);
      }
      store.set('nameAsked', true);
      d.remove();
      renderChip();
      onDone(getName());
    });
    d.showModal();
    setTimeout(() => input.focus(), 50);
  }

  // name chip in the header (tap to change the name)
  function renderChip() {
    let chip = document.getElementById('kidName');
    if (!chip) {
      chip = document.createElement('button');
      chip.id = 'kidName'; chip.className = 'kid-chip'; chip.type = 'button';
      chip.addEventListener('click', () => askName());
      document.querySelector('header.top .brand')?.after(chip);
    }
    const n = getName();
    chip.textContent = n ? `👋 ${n}` : '👋 Name';
    chip.setAttribute('aria-label', n ? `Hello ${n}. Change name` : 'Add your name');
  }

  // ── boot ────────────────────────────────────────────────────
  renderChip();
  if (!getName() && !store.get('nameAsked', false)) askName();
  else greet();
})();
