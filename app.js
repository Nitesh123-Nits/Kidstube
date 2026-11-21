/* Nanhi Seekh — kid-safe learning video PWA
 *
 * Safety model
 *  1. Whitelist only: the app plays IDs from videos.js or ones a parent added behind the PIN.
 *     There is no YouTube search, no links out, no comments, no recommendations.
 *  2. Locked player: the YouTube frame never receives a touch (pointer-events:none + a shield),
 *     so the YouTube logo, title link, "More videos" and end-screen suggestions can't be opened.
 *     Pause and end states are covered by the app's own poster / end card.
 *  3. Self-healing list: removed or non-embeddable videos are detected (thumbnail check +
 *     player error) and hidden automatically.
 *  4. Parent Zone (PIN): hide/add videos, daily screen-time limit, autoplay, backup.
 */
(() => {
  'use strict';

  // ── tiny helpers ────────────────────────────────────────────
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const thumb = (id, q = 'mqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const today = () => new Date().toISOString().slice(0, 10);
  const ID_RE = /^[A-Za-z0-9_-]{11}$/;

  const store = {
    get(k, d) { try { const v = localStorage.getItem('ns.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch { /* storage full / private mode */ } },
  };

  // ── state ───────────────────────────────────────────────────
  const state = {
    lang: store.get('lang', 'all'),
    level: store.get('level', 'all'),
    favs: new Set(store.get('favs', [])),
    hidden: new Set(store.get('hidden', [])),
    broken: new Set(store.get('broken', [])),
    custom: store.get('custom', []),
    settings: Object.assign({ limitMin: 0, autoplay: false }, store.get('settings', {})),
    usage: store.get('usage', { date: today(), sec: 0 }),
    parentOpen: false,
  };
  const save = {
    favs: () => store.set('favs', [...state.favs]),
    hidden: () => store.set('hidden', [...state.hidden]),
    broken: () => store.set('broken', [...state.broken]),
    custom: () => store.set('custom', state.custom),
    settings: () => store.set('settings', state.settings),
    usage: () => store.set('usage', state.usage),
  };

  const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const allVideos = () => [...VIDEOS, ...state.custom.filter((v) => !v.reel)];
  const allReels = () => [...REELS, ...state.custom.filter((v) => v.reel)];
  const findItem = (id) => allVideos().find((v) => v.id === id) || allReels().find((v) => v.id === id);
  const playable = (v) => !state.hidden.has(v.id) && !state.broken.has(v.id);
  const langOk = (v) => state.lang === 'all' || v.l === 'both' || v.l === state.lang;
  const levelOk = (v) => state.level === 'all' || !v.lv || v.lv === 'all' || v.lv === state.level;
  const visible = (v) => playable(v) && langOk(v) && levelOk(v);
  const langBadge = (l) => (l === 'hi' ? '<span class="badge hi">हिं</span>' : l === 'both' ? '<span class="badge">EN·हिं</span>' : '<span class="badge en">EN</span>');

  // ── toast ───────────────────────────────────────────────────
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  // ── broken-video detection ──────────────────────────────────
  // YouTube serves a 120×90 grey placeholder for ids that no longer exist.
  function markBroken(id) {
    if (state.broken.has(id)) return;
    state.broken.add(id); save.broken();
    $$(`[data-id="${CSS.escape(id)}"]`).forEach((el) => el.remove());
  }
  function onThumbLoad(e) {
    const img = e.target;
    if (img.naturalWidth === 120 && img.dataset.vid) markBroken(img.dataset.vid);
  }
  function checkThumb(id) {
    return new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i.naturalWidth !== 120);
      i.onerror = () => res(false);
      i.src = thumb(id) + '?v=' + Date.now();
    });
  }

  // ── cards ───────────────────────────────────────────────────
  function card(v, ctx) {
    return `<button class="card" data-id="${esc(v.id)}" data-ctx="${esc(ctx)}">
      <div class="thumb"><img loading="lazy" data-vid="${esc(v.id)}" src="${thumb(v.id)}" alt=""><span class="play">▶</span></div>
      ${state.favs.has(v.id) ? '<span class="fav-dot">❤️</span>' : ''}
      <div class="meta"><span class="title">${esc(v.t)}</span>${langBadge(v.l)}</div>
    </button>`;
  }
  // Context = which list "Up next" should come from
  const lists = {};
  function ctxList(ctx) { return (lists[ctx] || []).filter(visible); }

  // ── filters UI ──────────────────────────────────────────────
  function syncSeg() {
    $$('#langSeg button').forEach((b) => b.classList.toggle('on', b.dataset.lang === state.lang));
    $$('#levelSeg button').forEach((b) => b.classList.toggle('on', b.dataset.level === state.level));
  }
  $('#langSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.lang = b.dataset.lang; store.set('lang', state.lang); syncSeg(); route();
  });
  $('#levelSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.level = b.dataset.level; store.set('level', state.level); syncSeg(); route();
  });

  // ── views ───────────────────────────────────────────────────
  function renderHome() {
    const vids = allVideos().filter(visible);
    $('#catGrid').innerHTML = CATEGORIES.map((c) => {
      const n = vids.filter((v) => v.c === c.id).length;
      if (!n) return '';
      return `<a class="cat" href="#cat/${c.id}" style="background:${c.color}"><span class="e">${c.emoji}</span><span>${esc(c.en)}<small>${esc(c.hi)} · ${n}</small></span></a>`;
    }).join('');
    $('#shelves').innerHTML = CATEGORIES.map((c) => {
      const list = vids.filter((v) => v.c === c.id);
      if (!list.length) return '';
      lists['cat:' + c.id] = allVideos().filter((v) => v.c === c.id);
      return `<section class="shelf"><div class="shelf-head"><h2><i style="background:${c.color}"></i>${esc(c.en)}</h2><a href="#cat/${c.id}">See all ›</a></div>
        <div class="row">${list.slice(0, 12).map((v) => card(v, 'cat:' + c.id)).join('')}</div></section>`;
    }).join('') || `<div class="empty"><b>🙈</b>No videos for this filter. Try “All”.</div>`;
  }
  function renderCat(cid) {
    const c = catById[cid]; if (!c) { location.hash = '#home'; return; }
    $('#catTitle').innerHTML = `${c.emoji} ${esc(c.en)} <small style="color:var(--muted);font-size:16px">· ${esc(c.hi)}</small>`;
    lists['cat:' + cid] = allVideos().filter((v) => v.c === cid);
    const list = ctxList('cat:' + cid);
    $('#catList').innerHTML = list.map((v) => card(v, 'cat:' + cid)).join('') || `<div class="empty"><b>🙈</b>Nothing here for this filter.</div>`;
  }
  function renderFavs() {
    lists.favs = [...state.favs].map(findItem).filter(Boolean).filter((v) => !v.reel && REELS.every((r) => r.id !== v.id));
    const reelFavs = [...state.favs].map(findItem).filter(Boolean).filter((v) => v.reel || REELS.some((r) => r.id === v.id));
    const list = lists.favs.filter(playable);
    $('#favList').innerHTML = (list.map((v) => card(v, 'favs')).join('') +
      reelFavs.filter(playable).map((v) => card(v, 'reelfav')).join('')) ||
      `<div class="empty"><b>🤍</b>Tap the heart on a video to keep it here.</div>`;
    lists.reelfav = reelFavs;
  }

  document.addEventListener('click', (e) => {
    const c = e.target.closest('.card'); if (!c) return;
    const id = c.dataset.id, ctx = c.dataset.ctx;
    if (ctx === 'reelfav') { location.hash = '#reels/' + id; return; }
    openPlayer(id, ctx);
  });
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG' && e.target.dataset.vid) onThumbLoad(e); }, true);

  // ── router ──────────────────────────────────────────────────
  function showView(name) {
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    $$('.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === name || (name === 'cat' && a.dataset.tab === 'home')));
    $('.top').classList.toggle('hidden', name === 'reels' || name === 'parent');
  }
  function route() {
    const h = location.hash.slice(1) || 'home';
    const [name, arg] = h.split('/');
    if (name !== 'play') closePlayerUI();
    if (name !== 'reels') pauseReel();
    if (name !== 'parent') state.parentOpen = false;
    switch (name) {
      case 'cat': showView('cat'); renderCat(arg); break;
      case 'favs': showView('favs'); renderFavs(); break;
      case 'reels': showView('reels'); openReels(arg); break;
      case 'parent': showView('parent'); renderParent(); break;
      case 'play': break; // player overlay handles itself
      default: showView('home'); renderHome();
    }
    if (name !== 'play') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // ── YouTube IFrame API ──────────────────────────────────────
  let ytReadyResolve;
  const ytReady = new Promise((r) => (ytReadyResolve = r));
  window.onYouTubeIframeAPIReady = () => ytReadyResolve();
  (function loadYT() {
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => toast('Could not reach YouTube. Check the internet.');
    document.head.appendChild(s);
  })();
  const PLAYER_VARS = {
    controls: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3,
    fs: 0, disablekb: 1, cc_load_policy: 0, enablejsapi: 1, origin: location.origin,
  };
  const BAD_ERRORS = new Set([2, 5, 100, 101, 150]);

  // ── screen time ─────────────────────────────────────────────
  let anyPlaying = false;
  setInterval(() => {
    if (state.usage.date !== today()) state.usage = { date: today(), sec: 0 };
    if (!anyPlaying || document.hidden) return;
    state.usage.sec++;
    if (state.usage.sec % 10 === 0) save.usage();
    if (state.settings.limitMin > 0 && state.usage.sec >= state.settings.limitMin * 60) lockNow();
  }, 1000);
  function overLimit() { return state.settings.limitMin > 0 && state.usage.date === today() && state.usage.sec >= state.settings.limitMin * 60; }
  function lockNow() {
    save.usage();
    try { main && main.pauseVideo(); } catch {}
    try { reel && reel.pauseVideo(); } catch {}
    $('#lock').classList.remove('hidden');
  }
  $('#lockUnlock').addEventListener('click', async () => {
    if (await askPin('Parent PIN to unlock')) {
      state.usage.sec = Math.max(0, state.settings.limitMin * 60 - 15 * 60); save.usage();
      $('#lock').classList.add('hidden'); toast('Unlocked for 15 more minutes');
    }
  });

  // ── main player ─────────────────────────────────────────────
  let main = null, mainReady = false, cur = { id: null, ctx: null }, progT = null, seeking = false;
  const P = { player: $('#player'), poster: $('#poster'), posterImg: $('#posterImg'), end: $('#endcard'), play: $('#ctlPlay'), seek: $('#ctlSeek'), time: $('#ctlTime') };

  function queue() {
    let q = ctxList(cur.ctx);
    if (!q.some((v) => v.id === cur.id)) { const it = findItem(cur.id); if (it) q = [it, ...q]; }
    return q;
  }
  function neighbour(step) {
    const q = queue(); if (q.length < 2) return null;
    const i = q.findIndex((v) => v.id === cur.id);
    return q[(i + step + q.length) % q.length];
  }

  async function openPlayer(id, ctx) {
    if (overLimit()) { lockNow(); return; }
    const v = findItem(id); if (!v || !playable(v)) return;
    cur = { id, ctx: ctx || 'cat:' + v.c };
    if (!lists[cur.ctx]) lists[cur.ctx] = allVideos().filter((x) => x.c === v.c);
    const alreadyOpen = !P.player.classList.contains('hidden');
    if (location.hash !== '#play/' + id) history[alreadyOpen ? 'replaceState' : 'pushState'](null, '', '#play/' + id);
    P.player.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    $('#plTitle').textContent = v.t;
    $('#plFav').textContent = state.favs.has(id) ? '❤️' : '🤍';
    P.posterImg.src = thumb(id, 'hqdefault');
    P.poster.classList.remove('hidden'); P.end.classList.add('hidden');
    P.seek.value = 0; P.time.textContent = '0:00'; P.play.textContent = '▶';
    renderUpNext();
    P.player.scrollTop = 0;
    pauseReel();
    await ytReady;
    if (!main) {
      main = new YT.Player('ytMain', {
        host: 'https://www.youtube-nocookie.com',
        videoId: id,
        playerVars: { ...PLAYER_VARS, autoplay: 1 },
        events: {
          onReady: (e) => { mainReady = true; e.target.playVideo(); },
          onStateChange: onMainState,
          onError: (e) => { if (BAD_ERRORS.has(e.data)) skipBroken(cur.id); },
        },
      });
    } else if (mainReady) {
      main.loadVideoById(id);
    }
  }
  function renderUpNext() {
    const q = queue().filter((v) => v.id !== cur.id);
    const i = queue().findIndex((v) => v.id === cur.id);
    const ordered = [...q.slice(Math.max(0, i)), ...q.slice(0, Math.max(0, i))].slice(0, 12);
    $('#upNext').innerHTML = ordered.map((v) => card(v, cur.ctx)).join('');
  }
  function skipBroken(id) {
    markBroken(id);
    toast('This video is not available — playing the next one');
    const n = neighbour(1);
    setTimeout(() => (n && n.id !== id ? openPlayer(n.id, cur.ctx) : closePlayer()), 1200);
  }
  function onMainState(e) {
    const s = e.data;
    if (s === YT.PlayerState.PLAYING) {
      if (overLimit()) { lockNow(); return; }
      anyPlaying = true;
      P.poster.classList.add('hidden'); P.end.classList.add('hidden'); P.play.textContent = '⏸';
      startProgress();
    } else {
      anyPlaying = false; P.play.textContent = '▶';
      if (s === YT.PlayerState.PAUSED || s === YT.PlayerState.CUED) P.poster.classList.remove('hidden');
      if (s === YT.PlayerState.ENDED) showEndCard();
    }
  }
  function showEndCard() {
    const n = neighbour(1);
    $('#endNextTitle').textContent = n ? 'Next: ' + n.t : '';
    $('#nextBtn').classList.toggle('hidden', !n);
    P.end.classList.remove('hidden');
    if (state.settings.autoplay && n) setTimeout(() => { if (!P.end.classList.contains('hidden')) openPlayer(n.id, cur.ctx); }, 4000);
  }
  function startProgress() {
    clearInterval(progT);
    progT = setInterval(() => {
      if (!main || !mainReady || seeking) return;
      const d = main.getDuration() || 0, t = main.getCurrentTime() || 0;
      if (d > 0) P.seek.value = Math.round((t / d) * 1000);
      P.time.textContent = fmt(t);
    }, 500);
  }
  function togglePlay() {
    if (!main || !mainReady) return;
    const s = main.getPlayerState();
    if (s === YT.PlayerState.PLAYING) main.pauseVideo(); else { if (overLimit()) return lockNow(); main.playVideo(); }
  }
  $('#shield').addEventListener('click', togglePlay);
  P.poster.addEventListener('click', togglePlay);
  P.play.addEventListener('click', togglePlay);
  $('#ctlNext').addEventListener('click', () => { const n = neighbour(1); n && openPlayer(n.id, cur.ctx); });
  $('#ctlPrev').addEventListener('click', () => { const n = neighbour(-1); n && openPlayer(n.id, cur.ctx); });
  $('#nextBtn').addEventListener('click', () => { const n = neighbour(1); n && openPlayer(n.id, cur.ctx); });
  $('#replayBtn').addEventListener('click', () => { if (main) { main.seekTo(0, true); main.playVideo(); } });
  P.seek.addEventListener('input', () => { seeking = true; });
  P.seek.addEventListener('change', () => {
    if (main && mainReady) { const d = main.getDuration() || 0; main.seekTo((P.seek.value / 1000) * d, true); }
    seeking = false;
  });
  $('#plFav').addEventListener('click', () => { toggleFav(cur.id); $('#plFav').textContent = state.favs.has(cur.id) ? '❤️' : '🤍'; });
  $('#ctlFull').addEventListener('click', async () => {
    const el = P.player;
    if (document.fullscreenElement || el.classList.contains('fs')) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      el.classList.remove('fs');
      return;
    }
    if (el.requestFullscreen) {
      await el.requestFullscreen().catch(() => el.classList.add('fs'));
      try { await screen.orientation.lock('landscape'); } catch {}
    } else el.classList.add('fs'); // iOS Safari: CSS fullscreen
  });
  $('#plBack').addEventListener('click', () => history.back());

  function closePlayerUI() {
    if (P.player.classList.contains('hidden')) return;
    try { main && mainReady && main.pauseVideo(); } catch {}
    anyPlaying = false; clearInterval(progT);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    P.player.classList.remove('fs');
    P.player.classList.add('hidden');
    document.body.style.overflow = '';
  }
  function closePlayer() { history.back(); }

  function toggleFav(id) {
    if (state.favs.has(id)) { state.favs.delete(id); toast('Removed from favourites'); }
    else { state.favs.add(id); toast('Added to favourites ❤️'); }
    save.favs();
  }

  // ── reels ───────────────────────────────────────────────────
  let reel = null, reelReady = false, reelList = [], reelIdx = -1, scrollT = null, reelBuilt = '';
  const feed = $('#reelFeed'), layer = $('#reelLayer');

  function buildReels() {
    reelList = allReels().filter((v) => playable(v) && langOk(v));
    const sig = reelList.map((v) => v.id).join(',');
    if (sig === reelBuilt) return false;
    reelBuilt = sig;
    feed.innerHTML = reelList.length
      ? reelList.map((v, i) => `<div class="reel" data-i="${i}" data-id="${esc(v.id)}"><div class="bg" style="background-image:url('${thumb(v.id, 'hqdefault')}')"></div><img loading="lazy" data-vid="${esc(v.id)}" src="${thumb(v.id)}" alt=""></div>`).join('')
      : `<div class="empty" style="color:#fff;padding-top:30vh"><b>🎬</b>No reels for this language.</div>`;
    return true;
  }
  async function openReels(startId) {
    const rebuilt = buildReels();
    if (!reelList.length) return;
    let i = startId ? reelList.findIndex((v) => v.id === startId) : (rebuilt ? 0 : Math.max(0, reelIdx));
    if (i < 0) i = 0;
    feed.scrollTop = i * feed.clientHeight;
    reelIdx = -1;
    activateReel(i);
  }
  async function activateReel(i) {
    if (i === reelIdx || !reelList[i]) { if (reel && reelReady && i === reelIdx) reel.playVideo(); return; }
    if (overLimit()) { lockNow(); return; }
    reelIdx = i;
    const v = reelList[i];
    $('#reelTitle').textContent = v.t;
    $('#reelLang').outerHTML = langBadge(v.l).replace('class="badge', 'id="reelLang" class="badge');
    $('#reelFav').textContent = state.favs.has(v.id) ? '❤️' : '🤍';
    $('#reelPaused').classList.add('hidden');
    layer.classList.remove('show');
    await ytReady;
    if (location.hash.split('/')[0] !== '#reels') return;
    if (!reel) {
      reel = new YT.Player('ytReel', {
        host: 'https://www.youtube-nocookie.com',
        videoId: v.id,
        playerVars: { ...PLAYER_VARS, autoplay: 1 },
        events: {
          onReady: (e) => { reelReady = true; e.target.playVideo(); },
          onStateChange: onReelState,
          onError: (e) => {
            if (!BAD_ERRORS.has(e.data)) return;
            const bad = reelList[reelIdx]; if (bad) markBroken(bad.id);
            toast('Skipping a video that is not available');
            reelBuilt = ''; openReels();
          },
        },
      });
    } else if (reelReady) reel.loadVideoById(v.id);
    // If the browser blocked autoplay, show a big ▶ so the child knows to tap.
    setTimeout(() => {
      if (reelIdx === i && reel && reelReady && reel.getPlayerState() !== YT.PlayerState.PLAYING) $('#reelPaused').classList.remove('hidden');
    }, 1800);
  }
  function onReelState(e) {
    const s = e.data;
    if (s === YT.PlayerState.PLAYING) {
      if (overLimit()) { lockNow(); return; }
      anyPlaying = true; layer.classList.add('show'); $('#reelPaused').classList.add('hidden');
    } else {
      anyPlaying = false;
      if (s === YT.PlayerState.PAUSED) { layer.classList.remove('show'); $('#reelPaused').classList.remove('hidden'); }
      if (s === YT.PlayerState.ENDED) {
        layer.classList.remove('show');
        const n = (reelIdx + 1) % reelList.length;
        feed.scrollTo({ top: n * feed.clientHeight, behavior: 'smooth' });
      }
    }
  }
  function pauseReel() {
    try { reel && reelReady && reel.pauseVideo(); } catch {}
    layer.classList.remove('show');
  }
  feed.addEventListener('scroll', () => {
    layer.classList.remove('show');
    clearTimeout(scrollT);
    scrollT = setTimeout(() => activateReel(Math.round(feed.scrollTop / feed.clientHeight)), 160);
  }, { passive: true });
  feed.addEventListener('click', () => {
    if (!reel || !reelReady) return;
    if (reel.getPlayerState() === YT.PlayerState.PLAYING) reel.pauseVideo(); else { if (overLimit()) return lockNow(); reel.playVideo(); }
  });
  $('#reelFav').addEventListener('click', (e) => {
    e.stopPropagation(); const v = reelList[reelIdx]; if (!v) return;
    toggleFav(v.id); $('#reelFav').textContent = state.favs.has(v.id) ? '❤️' : '🤍';
  });

  // ── PIN ─────────────────────────────────────────────────────
  async function hash(s) {
    if (crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nanhi-seekh:' + s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    return 'p:' + s; // non-secure context fallback
  }
  function askPin(title) {
    return new Promise((res) => {
      const m = $('#pinModal'), inp = $('#pinInput'), err = $('#pinErr');
      $('#pinTitle').textContent = title; inp.value = ''; err.textContent = '';
      m.classList.remove('hidden'); setTimeout(() => inp.focus(), 50);
      const done = (v) => { m.classList.add('hidden'); $('#pinOk').onclick = $('#pinCancel').onclick = inp.onkeydown = null; res(v); };
      const check = async () => {
        if ((await hash(inp.value)) === store.get('pin', null)) done(true);
        else { err.textContent = 'Wrong PIN'; inp.value = ''; }
      };
      $('#pinOk').onclick = check;
      $('#pinCancel').onclick = () => done(false);
      inp.onkeydown = (e) => { if (e.key === 'Enter') check(); };
    });
  }

  // ── Parent Zone ─────────────────────────────────────────────
  function renderParent() {
    const gate = $('#parentGate'), panel = $('#parentPanel');
    if (state.parentOpen) { gate.classList.add('hidden'); panel.classList.remove('hidden'); renderPanel(); return; }
    panel.classList.add('hidden'); gate.classList.remove('hidden');
    const hasPin = !!store.get('pin', null);
    gate.innerHTML = hasPin
      ? `<div style="font-size:56px">🔒</div><h2>Parent Zone</h2><p>Enter your 4-digit PIN</p>
         <input id="gPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"><p class="err" id="gErr"></p>
         <button class="pill primary" id="gGo">Open</button>`
      : `<div style="font-size:56px">👨‍👩‍👧</div><h2>Set a Parent PIN</h2><p>Only grown-ups can change videos and screen time.</p>
         <input id="gPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="PIN">
         <input id="gPin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Again"><p class="err" id="gErr"></p>
         <button class="pill primary" id="gGo">Save PIN</button>`;
    const go = async () => {
      const p = $('#gPin').value;
      if (!/^\d{4}$/.test(p)) { $('#gErr').textContent = 'PIN must be 4 digits'; return; }
      if (!hasPin) {
        if (p !== $('#gPin2').value) { $('#gErr').textContent = 'PINs do not match'; return; }
        store.set('pin', await hash(p));
      } else if ((await hash(p)) !== store.get('pin', null)) { $('#gErr').textContent = 'Wrong PIN'; $('#gPin').value = ''; return; }
      state.parentOpen = true; renderParent();
    };
    $('#gGo').onclick = go;
    $$('#parentGate input').forEach((i) => (i.onkeydown = (e) => e.key === 'Enter' && go()));
  }

  let mFilter = '';
  function renderPanel() {
    const used = state.usage.date === today() ? Math.round(state.usage.sec / 60) : 0;
    const vids = allVideos(), reels = allReels();
    const limits = [0, 15, 30, 45, 60, 90, 120];
    $('#parentPanel').innerHTML = `
      <div class="view-head"><h1>🔒 Parent Zone</h1><span style="flex:1"></span><button class="pill" id="pLock">Lock</button></div>

      <div class="box">
        <h3>⏱ Screen time</h3>
        <p>Watched today: <span class="stat">${used}</span> min</p>
        <div class="fields">
          <label class="field">Daily limit
            <select id="pLimit">${limits.map((m) => `<option value="${m}" ${m === state.settings.limitMin ? 'selected' : ''}>${m ? m + ' minutes' : 'No limit'}</option>`).join('')}</select>
          </label>
        </div>
        <div class="row-btns">
          <label class="check"><input type="checkbox" id="pAuto" ${state.settings.autoplay ? 'checked' : ''}> Autoplay next video</label>
          <button class="pill" id="pResetUse">Reset today</button>
        </div>
      </div>

      <div class="box">
        <h3>➕ Add a video</h3>
        <p>Paste a YouTube link (watch, youtu.be or shorts). Only add videos you have watched yourself.</p>
        <label class="field">YouTube link or ID<input id="aUrl" placeholder="https://youtu.be/…"></label>
        <label class="field">Title the child will see<input id="aTitle" maxlength="70" placeholder="e.g. Five Little Monkeys"></label>
        <div class="fields">
          <label class="field">Category<select id="aCat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.en)}</option>`).join('')}</select></label>
          <label class="field">Language<select id="aLang"><option value="en">English</option><option value="hi">Hindi</option><option value="both">Both</option></select></label>
          <label class="field">Class<select id="aLv"><option value="all">All</option><option value="little">Nursery–KG</option><option value="big">Class 1–5</option></select></label>
        </div>
        <div class="row-btns">
          <label class="check"><input type="checkbox" id="aReel"> Short / Reel</label>
          <button class="pill primary" id="aAdd">Add video</button>
        </div>
        <p class="err" id="aErr"></p>
      </div>

      <div class="box">
        <h3>🎛 Manage videos</h3>
        <p>Untick to hide a video from your child. ${vids.length + reels.length} in the list · ${state.hidden.size} hidden · ${state.broken.size} unavailable.</p>
        <label class="field"><input id="mFilter" placeholder="Filter by title…" value="${esc(mFilter)}"></label>
        <div class="mlist" id="mList"></div>
        <div class="row-btns" style="margin-top:10px">
          <button class="pill" id="pRecheck">Re-check unavailable videos</button>
          <button class="pill" id="pShowAll">Unhide all</button>
        </div>
      </div>

      <div class="box">
        <h3>💾 Backup</h3>
        <p>Save your added videos, hidden list and settings, or move them to another phone.</p>
        <div class="row-btns">
          <button class="pill" id="pExport">Export</button>
          <label class="pill" style="cursor:pointer">Import<input type="file" id="pImport" accept="application/json" hidden></label>
          <button class="pill" id="pInstall">📲 Install app</button>
          <button class="pill" id="pPin">Change PIN</button>
        </div>
      </div>

      <div class="box">
        <h3>🛡 Make it even safer</h3>
        <ul class="tips">
          <li><b>Android:</b> Settings → Security → <b>App pinning</b>. Open Nanhi Seekh, pin it — the child can’t leave the app.</li>
          <li><b>iPhone/iPad:</b> Settings → Accessibility → <b>Guided Access</b>. Triple-click the side button inside the app.</li>
          <li>Install it from the browser menu (“Add to Home screen”) so it opens without the browser address bar.</li>
          <li>YouTube may still show short ads on some videos — that is controlled by YouTube, not by this app.</li>
        </ul>
      </div>`;
    renderManageList();
    bindPanel();
  }

  function renderManageList() {
    const f = mFilter.trim().toLowerCase();
    const groups = CATEGORIES.map((c) => {
      const items = [...allVideos(), ...allReels()].filter((v) => v.c === c.id && (!f || v.t.toLowerCase().includes(f)));
      if (!items.length) return '';
      return `<div class="mgroup">${c.emoji} ${esc(c.en)}</div>` + items.map((v) => {
        const isCustom = state.custom.some((x) => x.id === v.id);
        const isReel = v.reel || REELS.some((r) => r.id === v.id);
        const off = state.hidden.has(v.id) || state.broken.has(v.id);
        return `<div class="mitem ${off ? 'off' : ''}">
          <img loading="lazy" src="${thumb(v.id)}" alt="">
          <div class="mt">${esc(v.t)}<small>${isReel ? 'Reel · ' : ''}${v.l === 'hi' ? 'Hindi' : v.l === 'both' ? 'Both' : 'English'}${state.broken.has(v.id) ? ' · unavailable' : ''}${isCustom ? ' · added by you' : ''}</small></div>
          ${isCustom ? `<button class="pill danger" data-del="${esc(v.id)}">Delete</button>` : ''}
          <input type="checkbox" class="check" style="width:24px;height:24px;accent-color:var(--accent)" data-toggle="${esc(v.id)}" ${state.hidden.has(v.id) ? '' : 'checked'}>
        </div>`;
      }).join('');
    }).join('');
    $('#mList').innerHTML = groups || '<p>No match.</p>';
  }

  function bindPanel() {
    $('#pLock').onclick = () => { state.parentOpen = false; location.hash = '#home'; };
    $('#pLimit').onchange = (e) => { state.settings.limitMin = +e.target.value; save.settings(); toast('Saved'); };
    $('#pAuto').onchange = (e) => { state.settings.autoplay = e.target.checked; save.settings(); };
    $('#pResetUse').onclick = () => { state.usage = { date: today(), sec: 0 }; save.usage(); renderPanel(); };
    $('#mFilter').oninput = (e) => { mFilter = e.target.value; renderManageList(); };
    $('#mList').onchange = (e) => {
      const id = e.target.dataset.toggle; if (!id) return;
      if (e.target.checked) state.hidden.delete(id); else state.hidden.add(id);
      save.hidden(); e.target.closest('.mitem').classList.toggle('off', !e.target.checked);
      reelBuilt = '';
    };
    $('#mList').onclick = (e) => {
      const id = e.target.dataset.del; if (!id) return;
      state.custom = state.custom.filter((v) => v.id !== id); save.custom(); reelBuilt = ''; renderPanel();
    };
    $('#pShowAll').onclick = () => { state.hidden.clear(); save.hidden(); reelBuilt = ''; renderPanel(); };
    $('#pRecheck').onclick = async () => {
      const ids = [...state.broken]; if (!ids.length) { toast('Nothing to re-check'); return; }
      toast('Checking…');
      for (const id of ids) if (await checkThumb(id)) state.broken.delete(id);
      save.broken(); reelBuilt = ''; renderPanel();
      toast(`${ids.length - state.broken.size} video(s) back`);
    };
    $('#aAdd').onclick = async () => {
      const err = $('#aErr'); err.textContent = '';
      const id = parseId($('#aUrl').value);
      const t = $('#aTitle').value.trim();
      if (!id) { err.textContent = 'That does not look like a YouTube link.'; return; }
      if (!t) { err.textContent = 'Please type a title.'; return; }
      if ([...allVideos(), ...allReels()].some((v) => v.id === id)) { err.textContent = 'This video is already in the list.'; return; }
      $('#aAdd').disabled = true;
      const ok = await checkThumb(id);
      $('#aAdd').disabled = false;
      if (!ok) { err.textContent = 'Could not find that video. Check the link.'; return; }
      state.custom.push({ id, t, c: $('#aCat').value, l: $('#aLang').value, lv: $('#aLv').value, reel: $('#aReel').checked });
      state.broken.delete(id); save.broken(); save.custom(); reelBuilt = '';
      toast('Video added ✅'); renderPanel();
    };
    $('#pExport').onclick = () => {
      const data = { app: 'nanhi-seekh', v: 1, custom: state.custom, hidden: [...state.hidden], favs: [...state.favs], settings: state.settings };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = `nanhi-seekh-backup-${today()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $('#pImport').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (d.app !== 'nanhi-seekh') throw new Error('not a backup');
        state.custom = (d.custom || []).filter((v) => v && ID_RE.test(v.id) && typeof v.t === 'string' && catById[v.c]).map((v) => ({
          id: v.id, t: v.t.slice(0, 70), c: v.c, l: ['en', 'hi', 'both'].includes(v.l) ? v.l : 'en',
          lv: ['all', 'little', 'big'].includes(v.lv) ? v.lv : 'all', reel: !!v.reel,
        }));
        state.hidden = new Set((d.hidden || []).filter((x) => ID_RE.test(x)));
        state.favs = new Set((d.favs || []).filter((x) => ID_RE.test(x)));
        state.settings = Object.assign({ limitMin: 0, autoplay: false }, {
          limitMin: Number(d.settings?.limitMin) || 0, autoplay: !!d.settings?.autoplay,
        });
        save.custom(); save.hidden(); save.favs(); save.settings(); reelBuilt = '';
        toast('Backup restored'); renderPanel();
      } catch { toast('That file is not a Nanhi Seekh backup'); }
    };
    $('#pInstall').onclick = doInstall;
    $('#pPin').onclick = async () => {
      const p = prompt('New 4-digit PIN'); // parent-only area
      if (p == null) return;
      if (!/^\d{4}$/.test(p)) { toast('PIN must be 4 digits'); return; }
      store.set('pin', await hash(p)); toast('PIN changed');
    };
  }
  function parseId(s) {
    s = (s || '').trim();
    if (ID_RE.test(s)) return s;
    try {
      const u = new URL(s);
      const host = u.hostname.replace(/^www\.|^m\.|^music\./, '');
      let id = null;
      if (host === 'youtu.be') id = u.pathname.slice(1, 12);
      else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
        id = u.searchParams.get('v') || (u.pathname.match(/\/(shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/) || [])[2];
      }
      return id && ID_RE.test(id) ? id : null;
    } catch { return null; }
  }

  // ── install prompt ──────────────────────────────────────────
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredPrompt = e;
    if (!store.get('installDismissed', false)) $('#installBar').classList.remove('hidden');
  });
  async function doInstall() {
    if (!deferredPrompt) { toast('Use the browser menu → “Add to Home screen”'); return; }
    deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null;
    $('#installBar').classList.add('hidden');
  }
  $('#installBtn').onclick = doInstall;
  $('#installClose').onclick = () => { $('#installBar').classList.add('hidden'); store.set('installDismissed', true); };

  // ── kid-proofing ────────────────────────────────────────────
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) P.player.classList.remove('fs'); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { save.usage(); try { main && mainReady && main.pauseVideo(); } catch {} pauseReel(); }
  });
  const net = () => $('#offline').classList.toggle('hidden', navigator.onLine);
  window.addEventListener('online', net); window.addEventListener('offline', net); net();

  // ── boot ────────────────────────────────────────────────────
  syncSeg();
  if (location.hash.startsWith('#play/')) {
    const id = location.hash.slice(6);
    history.replaceState(null, '', '#home'); route();
    if (findItem(id)) openPlayer(id);
  } else route();
  if (overLimit()) lockNow();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
