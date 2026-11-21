/*
 * Nanhi Seekh — unlimited feeds (YouTube Data API v3).
 *
 * Every video that comes in through here must pass ALL of:
 *   • from a trusted kids' channel or a hand-picked topic playlist (below / parent-added)
 *   • YouTube status.madeForKids === true
 *   • embeddable, public, not live
 *   • title not matching the blocklist (scary / prank / gaming / etc.)
 *   • fits the section's topic filter (for mixed channels)
 *
 * Quota (free key = 10,000 units/day): a page of 50 videos costs ~2 units.
 * Results are cached on the device for 12 h.
 */
(() => {
  'use strict';

  // ── Trusted channels ───────────────────────────────────────
  // l: 'en' | 'hi' | 'auto' (decide per video from its title)
  const CHANNELS = {
    chuchu:       { id: 'UCBnZ16ahKA2DZ_T5W0FPUXg', name: 'ChuChu TV', l: 'en' },
    chuchuhi:     { id: 'UCbH4Ii9Htdqc-QgxoV3M0Qw', handle: '@ChuChuTVHindi', name: 'ChuChu TV Hindi', l: 'hi' },
    sss:          { handle: '@SuperSimpleSongs', name: 'Super Simple Songs', l: 'en' },
    cocomelon:    { id: 'UCbCmjCuTUZos6Inko4u57UQ', handle: '@CoComelon', name: 'CoComelon', l: 'en' },
    pinkfong:     { id: 'UCcdwLMPsaU2ezNSJU1nFoBQ', name: 'Pinkfong', l: 'en' },
    pinkfonghi:   { id: 'UCHTSccRwHWRy9B-UN8YszVw', name: 'Pinkfong Hindi', l: 'hi' },
    jack:         { id: 'UCVcQH8A634mauPrGbWs7QlQ', name: 'Jack Hartmann', l: 'en' },
    klt:          { id: 'UC7EFWpvc1wYuUwrtZ_BLi9A', handle: '@klt', name: 'Kids Learning Tube', l: 'en' },
    peekaboo:     { id: 'UCxlJ45KjG4XVcQ_hd8j227A', name: 'Peekaboo Kidz (Dr. Binocs)', l: 'en' },
    alphablocks:  { id: 'UC_qs3c0ehDvZkbiEbOj6Drg', handle: '@officialalphablocks', name: 'Alphablocks', l: 'en' },
    numberblocks: { id: 'UCPlwvN0w4qFSP1FllALB92w', name: 'Numberblocks', l: 'en' },
    scratch:      { id: 'UC8NFs-VWUsyuq4zaYVVMgCQ', name: 'Scratch Garden', l: 'en' },
    rocknlearn:   { id: 'UCExx109KH5msQR0n52ZzyAw', name: "Rock 'N Learn", l: 'en' },
    jugnu:        { id: 'UCsCe7SNQckiRJ6y563SIupg', name: 'Jugnu Kids', l: 'auto' },
    infobells:    { id: 'UC1ciY6kR3yj3kaKZ6R7ewAg', name: 'Infobells Hindi', l: 'hi' },
    kidsonehi:    { id: 'UC2J1Ytfh69Tca-4-Ur1bjaw', name: 'KidsOne Hindi', l: 'hi' },
    magicboxhi:   { id: 'UCJSZLZoHhJpV4m6DfWkuXww', name: 'MagicBox Hindi', l: 'hi' },
  };

  // ── Topic filters for mixed channels ───────────────────────
  const RX = {
    abc: /\b(abc|phonics?|alphabets?|letters?|a for|spell|reading|read|vowels?|sight words?)\b/i,
    varna: /(varnamala|varnmala|वर्णमाला|स्वर|व्यंजन|अ से|क से|ka kha|a aa|swar|vyanjan|barakhadi|बारहखड़ी|matra|मात्रा)/i,
    hiRhyme: /(rhyme|balgeet|bal geet|poem|song|गीत|कविता|बालगीत|गाना)/i,
    count: /(count|number|numbers|ginti|गिनती|1 to|one to|123|\b\d+\b)/i,
    maths: /(multipl|times table|tables?|pahada|पहाड़ा|skip count|addition|add\b|subtract|division|divide|fraction|math|maths|place value|shapes)/i,
    world: /(colou?rs?|shapes?|animals?|fruits?|vegetables?|days of|months?|seasons?|weather|vehicles?|body parts|opposites|family|birds?|insects?|rang|रंग|जानवर|फल|सब्ज़ी)/i,
    science: /(planet|space|solar|sun|moon|earth|body|science|ocean|dinosaur|volcano|plants?|water cycle|weather|magnet|light|sound|brain|heart|bones|teeth|germs|food chain|habitat)/i,
    story: /(story|stories|kahani|kahaniya|कहानी|कहानियाँ|tale|fable|panchatantra|पंचतंत्र|tenali|akbar|birbal)/i,
    habits: /(habit|manners?|sorry|please|thank|brush|wash|share|sharing|kind|kindness|clean|healthy|safety|feelings?|emotions?|brave|believe|never give up|calm|mindful|i can|i am|respect|help|आदत|अच्छी)/i,
  };

  // ── Sources per section (channels + hand-picked playlists) ──
  const FEEDS = {
    abc: [
      { ch: 'alphablocks' }, { ch: 'chuchu', match: RX.abc }, { ch: 'jack', match: RX.abc },
      { ch: 'rocknlearn', match: RX.abc }, { ch: 'scratch', match: RX.abc },
      { pl: 'PLOBrP3u5XhVeAl-bbEbA0hlwslpzIDbEZ' }, { pl: 'PL_ym6QHjS1sznCEmTtHOXNi9s9naNWXX5' }, { pl: 'PL1wrsEJEvZjY6i8ORkD2HNUHTu1eNhYxH' },
    ],
    varna: [
      { ch: 'chuchuhi', match: RX.varna }, { ch: 'infobells', match: RX.varna }, { ch: 'jugnu', match: RX.varna },
      { ch: 'kidsonehi', match: RX.varna }, { pl: 'PL9856E11UK1liy9GfB2cvz2WadeSjjUfC' },
    ],
    rhymes: [
      { ch: 'sss' }, { ch: 'cocomelon' }, { ch: 'pinkfong' },
      { ch: 'chuchu', exclude: RX.abc }, { ch: 'jugnu', lang: 'en' },
      { pl: 'PL028565C616627F50' }, { pl: 'PLdkj6XH8GYPQDvHXaUdRQOSaoWFAJ0m-4' }, { pl: 'PLdkj6XH8GYPRwKQuzlwDsdI2mZu4AwYkp' },
    ],
    balgeet: [
      { ch: 'infobells', match: RX.hiRhyme, exclude: RX.story }, { ch: 'jugnu', lang: 'hi' }, { ch: 'chuchuhi', exclude: RX.varna },
      { ch: 'pinkfonghi' }, { pl: 'PLixG27jLUjdDL8E4iGMkBxzGoLgdTnXYS' }, { pl: 'PLixG27jLUjdAcAytYTq6T0DD6vrpRCHq-' }, { pl: 'PLyzQFod6srOsws5kff55izBuxcS70cSoy' },
      { pl: 'PLXi8h0h9MyVp2_MrKzq0NdS8mjS5Uy2Lr' }, { pl: 'PLV5iLLq16YdqZWoC3xOIsDPJHUJCKv5_N' },
    ],
    numbers: [
      { ch: 'numberblocks' }, { ch: 'jack', match: RX.count }, { ch: 'chuchuhi', match: RX.count },
      { ch: 'chuchu', match: RX.count }, { pl: 'PLRiuMCKuXhE9KkI47wnhV21TgI3awRvjT' }, { pl: 'PLqJVjI_SW-ujSYktOPcftIj5wBqoBGz92' },
    ],
    maths: [
      { pl: 'PL_ym6QHjS1swgJe7QmMQXwoZuMY7Tq0qT' }, { ch: 'klt', match: RX.maths }, { ch: 'jack', match: RX.maths },
      { ch: 'numberblocks', match: RX.maths }, { pl: 'PLcO9YWJMjDsElUtBXHFGtIEeiVFF2uVeS' }, { pl: 'PLrFeF_SDsj1T25dwZ3meLuKQwcqsG-8yU' },
      { pl: 'PLE9mORfHbAPcpo6JzSnfFnx7M4e28A8F0' }, { pl: 'PLRvp9h0EIGeO1hGAdSzCnJiXxhevCBqS_' },
    ],
    world: [
      { ch: 'rocknlearn', match: RX.world }, { ch: 'chuchu', match: RX.world }, { ch: 'jack', match: RX.world },
      { ch: 'chuchuhi', match: RX.world }, { pl: 'PLCGt6XPQhLd6PCPoSjpaNysVBDog7obV0' },
      { pl: 'PLV_j9JcnRjk9rDIWS5e3QTfX_w8xIia85' }, { pl: 'PLQK2XiUY9C2g4s57gUb6MLpq9WRuwjk0Q' },
    ],
    science: [
      { ch: 'peekaboo' }, { ch: 'klt', match: RX.science }, { ch: 'scratch', match: RX.science },
      { pl: 'PLmJ33rwb1zZZj2EwyHxV_EntBTLZSTlTQ' }, { pl: 'PL8ZY46MKzZwlTM3glv6xRZY7AJcjAsHNR' }, { pl: 'PL_ym6QHjS1szUhzH9URPbDflLczfPHF6P' },
    ],
    stories: [
      { ch: 'kidsonehi', match: RX.story }, { ch: 'magicboxhi', match: RX.story }, { ch: 'infobells', match: RX.story },
      { ch: 'chuchu', match: RX.story }, { pl: 'PLTfdr3eI0KBTc3Q5HIx8x2UXILav_UBbi' }, { pl: 'PL1_0-ahjJfMLPuodIHfOAW39bnncqrLSQ' },
      { pl: 'PL4TAg1WakFVy1uXYUFKtWLtXQQ7lpSh8M' }, { pl: 'PL5ZmULN4pbg6rV6OzRrTBtLYVHPNp7AXm' }, { pl: 'PLJHHPzufWhupmGCDvV3-wzIfQTz6WGLSV' },
    ],
    habits: [
      { pl: 'PLTqbzo0mOzyhC-AQUxeSAB3lVH_u0Q3PY' }, { ch: 'chuchu', match: RX.habits }, { ch: 'jack', match: RX.habits },
      { ch: 'sss', match: RX.habits }, { ch: 'chuchuhi', match: RX.habits }, { ch: 'cocomelon', match: RX.habits },
    ],
  };
  // Reels: each trusted channel's Shorts shelf + short-clip playlists
  const REEL_SOURCES = [
    { ch: 'chuchu' }, { ch: 'chuchuhi' }, { ch: 'infobells' }, { ch: 'jugnu' }, { ch: 'numberblocks' },
    { ch: 'alphablocks' }, { ch: 'sss' }, { ch: 'pinkfong' }, { ch: 'jack' }, { ch: 'peekaboo' },
    { pl: 'PLofvtVlC0Yk55Rji1bf0WtSH5Phdz_oOb' }, { pl: 'PLrPLXfZ7wDlPXPF3qkYEsSxGHrQkX2Hxg' },
  ];

  // Never allowed, whatever the source
  const BLOCK = /(\b(prank|pranks|horror|scary|ghosts?|bhoot|bhut|bhutiya|chudail|daayan|dayan|zombies?|killers?|kill|killed|blood|bloody|guns?|shoot|shooting|fights?|fighting|war|kiss|kissing|asmr|unboxing|gameplay|minecraft|roblox|fortnite|pubg|gta|elsa|joker|hulk|halloween|devil|demons?|witch|witches|vampires?|skibidi|huggy|mukbang|challenge|sponsored|giveaway)\b|love story|girlfriend|boyfriend|toy review|surprise eggs?|free ?fire|spider-?man|poppy playtime|#ad\b|live\s*stream|🔴|डरावन|भूत|चुड़ैल)/i;

  const TTL = 12 * 3600e3;
  const MAX_ITEMS = 400;
  const API = 'https://www.googleapis.com/youtube/v3/';

  // ── storage ────────────────────────────────────────────────
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('ns.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch { /* full */ } },
    del(k) { try { localStorage.removeItem('ns.' + k); } catch {} },
  };
  const today = () => new Date().toISOString().slice(0, 10);
  // purge caches left by the old search feature
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('ns.search.')).forEach((k) => {
      const v = JSON.parse(localStorage.getItem(k) || '{}'); if (!v.ts || Date.now() - v.ts > 24 * 3600e3) localStorage.removeItem(k);
    });
  } catch {}

  // ── key + quota ────────────────────────────────────────────
  const key = () => (LS.get('apikey', '') || (window.KIDSTUBE_CONFIG || {}).youtubeApiKey || '').trim();
  const hasKey = () => !!key();
  let quotaHitDate = LS.get('quotaHit', '');
  const quotaOut = () => quotaHitDate === today();
  function addUnits(n) {
    const u = LS.get('units', { date: today(), n: 0 });
    if (u.date !== today()) { u.date = today(); u.n = 0; }
    u.n += n; LS.set('units', u);
  }
  function units() { const u = LS.get('units', { date: today(), n: 0 }); return u.date === today() ? u.n : 0; }

  async function api(path, params, cost = 1) {
    const k = key();
    if (!k) { const e = new Error('no key'); e.noKey = true; throw e; }
    if (quotaOut()) { const e = new Error('quota'); e.quota = true; throw e; }
    const u = new URL(API + path);
    Object.entries(params).forEach(([a, b]) => { if (b !== '' && b != null) u.searchParams.set(a, b); });
    u.searchParams.set('key', k);
    const r = await fetch(u.toString());
    addUnits(cost);
    if (!r.ok) {
      let reason = '';
      try { const j = await r.json(); reason = j?.error?.errors?.[0]?.reason || j?.error?.status || ''; } catch {}
      const e = new Error(reason || ('HTTP ' + r.status)); e.status = r.status; e.reason = reason;
      if (/quota|rateLimit|dailyLimit/i.test(reason)) { e.quota = true; quotaHitDate = today(); LS.set('quotaHit', quotaHitDate); }
      throw e;
    }
    return r.json();
  }

  // ── channels ───────────────────────────────────────────────
  const customChannels = () => LS.get('channels', []);
  function allChannels() {
    const out = { ...CHANNELS };
    customChannels().forEach((c) => { out[c.key] = c; });
    return out;
  }
  const chMap = LS.get('chmap', {});
  async function channelId(chKey) {
    const c = allChannels()[chKey]; if (!c) return null;
    if (c.id) return c.id;
    if (chMap[c.handle] !== undefined) return chMap[c.handle];
    try {
      const j = await api('channels', { part: 'id', forHandle: c.handle });
      chMap[c.handle] = j.items?.[0]?.id || null;
    } catch (e) { if (e.quota || e.noKey) throw e; chMap[c.handle] = null; }
    LS.set('chmap', chMap);
    return chMap[c.handle];
  }
  function sourcesFor(cat) {
    const extra = customChannels().filter((c) => c.c === cat).map((c) => ({ ch: c.key }));
    return [...(FEEDS[cat] || []), ...extra];
  }
  function reelSources() {
    return [...REEL_SOURCES, ...customChannels().map((c) => ({ ch: c.key }))];
  }

  // ── fetching ───────────────────────────────────────────────
  async function playlistFor(src, kind) {
    if (src.pl) return src.pl;
    const id = await channelId(src.ch); if (!id) return null;
    const tail = id.slice(2);
    if (kind === 'reel') return 'UUSH' + tail;      // channel's Shorts shelf
    return (src._uu ? 'UU' : 'UULF') + tail;        // long-form uploads (fallback: all uploads)
  }
  async function fetchPage(src, kind, token) {
    const pl = await playlistFor(src, kind);
    if (!pl) return { ids: [], next: null };
    try {
      const j = await api('playlistItems', { part: 'contentDetails', playlistId: pl, maxResults: 50, pageToken: token || '' });
      return { ids: (j.items || []).map((i) => i.contentDetails?.videoId).filter(Boolean), next: j.nextPageToken || null };
    } catch (e) {
      if (e.status === 404 && src.ch && kind !== 'reel' && !src._uu) { src._uu = true; return fetchPage(src, kind, ''); }
      throw e;
    }
  }
  async function details(ids) {
    const out = [];
    for (let i = 0; i < ids.length; i += 50) {
      const j = await api('videos', { part: 'snippet,contentDetails,status', id: ids.slice(i, i + 50).join(','), maxResults: 50 });
      out.push(...(j.items || []));
    }
    return out;
  }
  function dur(iso) {
    const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
    if (!m) return 0;
    return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
  }
  function cleanTitle(t) {
    let s = String(t || '').replace(/#\S+/g, '').replace(/\s+/g, ' ').trim();
    const cut = s.split(/\s[|｜•]\s|\s-\s(?=[A-Z][A-Za-z ]*(TV|Kids|Songs|Rhymes|Channel))/)[0].trim();
    if (cut.length >= 6) s = cut;
    return s.length > 70 ? s.slice(0, 67).trim() + '…' : s;
  }
  function detectLang(title, chLang, srcLang) {
    const deva = /[ऀ-ॿ]/.test(title);
    const hiWords = /\b(hindi|balgeet|bal geet|kahani|kahaniya|ginti|pahada|varnamala|varnmala|hindi rhymes)\b/i.test(title);
    if (srcLang) return srcLang;
    if (chLang === 'hi') return /\benglish\b/i.test(title) && !deva ? 'en' : 'hi';
    if (chLang === 'en') return deva || hiWords ? 'hi' : 'en';
    return deva || hiWords ? 'hi' : 'en';
  }
  function accept(v, kind, src) {
    const s = v.status || {}, sn = v.snippet || {};
    if (!s.embeddable || s.privacyStatus !== 'public' || s.madeForKids !== true) return false;
    if (sn.liveBroadcastContent && sn.liveBroadcastContent !== 'none') return false;
    const d = dur(v.contentDetails?.duration);
    if (kind === 'reel' ? (d < 5 || d > 75) : (d < 60 || d > 4 * 3600)) return false;
    const title = sn.title || '';
    if (BLOCK.test(title)) return false;
    if (src?.match && !src.match.test(title)) return false;
    if (src?.exclude && src.exclude.test(title)) return false;
    if (src?.lang) {
      const chLang = src.ch ? allChannels()[src.ch]?.l : '';
      if (detectLang(title, chLang) !== src.lang) return false;
    }
    return true;
  }
  function toItem(v, src, cat, kind) {
    const sn = v.snippet || {};
    const chLang = src?.ch ? allChannels()[src.ch]?.l : (TRUSTED_LANG.get(sn.channelId) || 'auto');
    return {
      id: v.id, t: cleanTitle(sn.title), c: cat, l: detectLang(sn.title || '', chLang, src?.lang),
      lv: 'all', d: dur(v.contentDetails?.duration), ch: sn.channelId, by: sn.channelTitle || '', reel: kind === 'reel', api: 1,
    };
  }
  const TRUSTED_LANG = new Map(); // channelId -> lang (filled lazily)

  // ── feed engine (round-robin over sources, paged, cached) ──
  const busy = {};
  const mode = () => (hasKey() && !quotaOut() ? 'api' : 'free');
  function stateFor(feedKey, n) {
    const st = LS.get('feed.' + feedKey, null);
    if (st && st.n === n && st.mode === mode() && Date.now() - st.ts < TTL) return st;
    return { ts: Date.now(), n, mode: mode(), items: [], src: Array.from({ length: n }, () => ({ token: '', done: false, ids: null, pos: 0 })), rr: 0 };
  }
  function cached(feedKey) {
    const st = LS.get('feed.' + feedKey, null);
    return st && Date.now() - st.ts < TTL ? st.items : [];
  }
  function exhausted(feedKey, n) {
    const st = LS.get('feed.' + feedKey, null);
    return !!st && st.n === n && st.mode === mode() && st.src.every((s) => s.done);
  }
  /**
   * Load more items for a feed.
   * @param feedKey  'cat:abc' | 'reels'
   * @param sources  array of {ch|pl, match?, exclude?, lang?}
   * @param kind     'main' | 'reel'
   * @param opts     { want, skip:Set<id>, cat }
   */
  function more(feedKey, sources, kind, opts = {}) {
    if (busy[feedKey]) return busy[feedKey];
    if (mode() === 'free') {
      busy[feedKey] = moreFree(feedKey, sources, kind, opts);
      return busy[feedKey].finally(() => { busy[feedKey] = null; });
    }
    const want = opts.want || 16, skip = opts.skip || new Set();
    busy[feedKey] = (async () => {
      const st = stateFor(feedKey, sources.length);
      const seen = new Set(st.items.map((i) => i.id));
      const out = [];
      let calls = 0;
      while (out.length < want && calls < 10) {
        const live = st.src.map((_, i) => i).filter((i) => !st.src[i].done);
        if (!live.length) break;
        const i = live[st.rr % live.length]; st.rr++; calls++;
        const s = st.src[i], src = sources[i];
        try {
          const { ids, next } = await fetchPage(src, kind, s.token);
          s.token = next || ''; if (!next) s.done = true;
          const fresh = ids.filter((id) => !seen.has(id) && !skip.has(id));
          if (!fresh.length) continue;
          const vids = await details(fresh);
          for (const v of vids) {
            if (!accept(v, kind, src)) continue;
            const it = toItem(v, src, opts.cat || '', kind);
            if (seen.has(it.id)) continue;
            seen.add(it.id); out.push(it);
          }
        } catch (e) {
          if (e.quota || e.noKey) break;
          s.done = true; // broken source: skip it from now on
        }
      }
      st.items.push(...out);
      if (st.items.length > MAX_ITEMS) st.items = st.items.slice(st.items.length - MAX_ITEMS);
      st.ts = st.ts || Date.now();
      LS.set('feed.' + feedKey, st);
      return out;
    })();
    return busy[feedKey].finally(() => { busy[feedKey] = null; });
  }


  // ── key-free engine ────────────────────────────────────────
  // Reads whole playlists (a channel's uploads/Shorts shelf or a topic playlist, up to 200
  // videos each) through a hidden, muted YouTube player (cuePlaylist + getPlaylist).
  // Titles come from noembed.com (a public oEmbed service) so the blocklist and topic
  // filters still apply. If a title can't be fetched, mixed-topic sources are skipped.
  const waitYT = () => new Promise((res) => {
    if (window.YT && window.YT.Player) return res();
    const t = setInterval(() => { if (window.YT && window.YT.Player) { clearInterval(t); res(); } }, 200);
  });
  let loaderP = null, loaderQueue = Promise.resolve();
  function loader() {
    if (loaderP) return loaderP;
    loaderP = waitYT().then(() => new Promise((res) => {
      const box = document.createElement('div');
      box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:fixed;left:-10000px;top:0;width:320px;height:180px;opacity:0;pointer-events:none;';
      const d = document.createElement('div'); d.id = 'ytListLoader'; box.appendChild(d); document.body.appendChild(box);
      const pl = new YT.Player('ytListLoader', {
        host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 0, controls: 0, mute: 1, playsinline: 1, origin: location.origin },
        events: { onReady: () => res(pl) },
      });
    }));
    return loaderP;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function readPlaylist(listId) {
    const c = LS.get('pl.' + listId, null);
    if (c && Date.now() - c.ts < 24 * 3600e3) return c.ids;
    // one playlist at a time through the single hidden player
    const job = loaderQueue.then(async () => {
      const p = await loader();
      let before = '';
      try { before = JSON.stringify(p.getPlaylist() || []); } catch {}
      try { p.cuePlaylist({ listType: 'playlist', list: listId, index: 0 }); } catch { return []; }
      for (let t = 0; t < 32; t++) { // up to ~8 s
        await sleep(250);
        let ids = null;
        try { ids = p.getPlaylist(); } catch {}
        if (ids && ids.length && JSON.stringify(ids) !== before) return ids.filter((x) => /^[A-Za-z0-9_-]{11}$/.test(x));
      }
      return [];
    });
    loaderQueue = job.catch(() => []);
    const ids = await job;
    LS.set('pl.' + listId, { ts: Date.now(), ids });
    return ids;
  }
  const titleCache = LS.get('titles', {});
  let titleDirty = 0;
  async function titleOf(id) {
    if (titleCache[id] !== undefined) return titleCache[id];
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 5000);
      const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { signal: ctl.signal });
      clearTimeout(to);
      const j = await r.json();
      titleCache[id] = j && !j.error && j.title ? { t: j.title, a: j.author_name || '' } : null;
    } catch { return undefined; } // network hiccup: don't cache
    if (++titleDirty % 20 === 0) saveTitles();
    return titleCache[id];
  }
  function saveTitles() {
    const keys = Object.keys(titleCache);
    if (keys.length > 4000) keys.slice(0, keys.length - 4000).forEach((k) => delete titleCache[k]);
    LS.set('titles', titleCache);
  }
  async function mapLimit(arr, n, fn) {
    const out = new Array(arr.length); let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, arr.length) }, async () => { while (i < arr.length) { const k = i++; out[k] = await fn(arr[k]); } }));
    return out;
  }
  async function freeListFor(src, kind, s) {
    if (src.pl) return readPlaylist(src.pl);
    const ch = allChannels()[src.ch]; if (!ch || !ch.id) return [];
    const tail = ch.id.slice(2);
    if (kind === 'reel') return readPlaylist('UUSH' + tail);
    let ids = await readPlaylist('UULF' + tail);
    if (!ids.length) ids = await readPlaylist('UU' + tail);
    return ids;
  }
  async function moreFree(feedKey, sources, kind, opts) {
    const want = opts.want || 16, skip = opts.skip || new Set();
    const st = stateFor(feedKey, sources.length);
    const seen = new Set(st.items.map((i) => i.id));
    const out = [];
    let rounds = 0;
    while (out.length < want && rounds < 12) {
      const live = st.src.map((_, i) => i).filter((i) => !st.src[i].done);
      if (!live.length) break;
      const i = live[st.rr % live.length]; st.rr++; rounds++;
      const s = st.src[i], src = sources[i];
      if (!s.ids) { try { s.ids = await freeListFor(src, kind, s); } catch { s.ids = []; } }
      const chunk = s.ids.slice(s.pos, s.pos + 12); s.pos += chunk.length;
      if (s.pos >= s.ids.length) s.done = true;
      const fresh = chunk.filter((id) => !seen.has(id) && !skip.has(id));
      if (!fresh.length) continue;
      const titles = await mapLimit(fresh, 6, titleOf);
      const chLang = src.ch ? allChannels()[src.ch]?.l : 'auto';
      const label = src.ch ? allChannels()[src.ch]?.name : '';
      fresh.forEach((id, k) => {
        const tt = titles[k];
        const raw = tt ? tt.t : '';
        if (!raw && (src.match || src.lang)) return;          // can't verify topic → skip
        if (raw && BLOCK.test(raw)) return;
        if (raw && src.match && !src.match.test(raw)) return;
        if (raw && src.exclude && src.exclude.test(raw)) return;
        const l = raw ? detectLang(raw, chLang, src.lang) : (src.lang || (chLang === 'hi' ? 'hi' : 'en'));
        if (src.lang && l !== src.lang) return;
        seen.add(id);
        out.push({ id, t: raw ? cleanTitle(raw) : (label ? '▶ ' + label : '▶ Learning video'), c: opts.cat || '', l, lv: 'all', by: tt?.a || label || '', reel: kind === 'reel', api: 1 });
      });
    }
    saveTitles();
    st.items.push(...out);
    if (st.items.length > MAX_ITEMS) st.items = st.items.slice(st.items.length - MAX_ITEMS);
    LS.set('feed.' + feedKey, st);
    return out;
  }

  // ── parent tools ───────────────────────────────────────────
  function setKey(k) { LS.set('apikey', (k || '').trim()); quotaHitDate = ''; LS.del('quotaHit'); }
  async function testKey() {
    const j = await api('videos', { part: 'id', id: 'XqZsoesa55w' });
    return (j.items || []).length > 0;
  }
  function parseChannel(input) {
    const s = (input || '').trim();
    if (/^UC[A-Za-z0-9_-]{22}$/.test(s)) return { id: s };
    if (/^@[\w.-]{3,}$/.test(s)) return { handle: s };
    try {
      const u = new URL(s);
      const m = u.pathname.match(/\/channel\/(UC[A-Za-z0-9_-]{22})/); if (m) return { id: m[1] };
      const h = u.pathname.match(/\/(@[\w.-]{3,})/); if (h) return { handle: h[1] };
    } catch {}
    return null;
  }
  async function addChannel(input, cat, lang) {
    const p = parseChannel(input); if (!p) throw new Error('That is not a YouTube channel link.');
    const j = await api('channels', p.id ? { part: 'snippet', id: p.id } : { part: 'snippet', forHandle: p.handle });
    const it = j.items?.[0]; if (!it) throw new Error('Channel not found.');
    const list = customChannels().filter((c) => c.id !== it.id);
    list.push({ key: 'c_' + it.id, id: it.id, name: it.snippet?.title || it.id, l: lang, c: cat });
    LS.set('channels', list);
    clearFeeds();
    return it.snippet?.title || it.id;
  }
  function removeChannel(id) { LS.set('channels', customChannels().filter((c) => c.id !== id)); clearFeeds(); }
  function clearFeeds() {
    try { Object.keys(localStorage).filter((k) => k.startsWith('ns.feed.') || k.startsWith('ns.pl.') || k.startsWith('ns.search.')).forEach((k) => localStorage.removeItem(k)); } catch {}
  }

  window.Feeds = {
    hasKey, quotaOut, units, mode, more, cached, exhausted, sourcesFor, reelSources,
    setKey, testKey, addChannel, removeChannel, customChannels, clearFeeds,
    builtInChannels: () => Object.values(CHANNELS).map((c) => c.name),
    _internals: { accept, cleanTitle, detectLang, dur, BLOCK },
  };
})();
