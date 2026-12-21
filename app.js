// Routes: #/  |  #/map[/bridge]  |  #/watch/<id>
const $ = (sel, root = document) => root.querySelector(sel);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ---------- content index ----------
const ALL = SECTIONS.flatMap(s => s.items.map((item, i) => Object.assign(item, { sec: s, no: i + 1, hook: HOOKS[item.id], quiz: QUIZ[item.id] })));
const MAIN = ALL.filter(i => i.sec.main);
const byId = Object.assign(Object.create(null), Object.fromEntries(ALL.map(i => [i.id, i])));
const TYPE = { video: '影片', article: '文章', link: '文章', card: '翻卡' };
const itemUrl = i => i.url || `https://www.youtube.com/watch?v=${i.yt}&t=${i.start || 0}s`;
const label = i => i.sec.id === 'video' ? `第 ${i.no} 集` : TYPE[i.type];
const doneLabel = i => i.quiz ? '看完了，做測驗' : '標記完成';
const meta = i => [label(i), i.mins && `${i.mins} 分鐘`].filter(Boolean).join(' · ');

// ---------- state (this browser only) ----------
const KEY = 'ragflix';
const state = { done: {}, pos: {}, notes: {}, seen: {}, weak: {}, last: null };
function load() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  for (const k of ['done', 'pos', 'notes', 'seen', 'weak']) state[k] = saved?.[k] && typeof saved[k] === 'object' ? saved[k] : {};
  state.last = saved?.last ?? null;
}
load();
window.addEventListener('storage', load); // keep other open tabs from overwriting newer progress
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function streak() {
  const days = new Set(Object.values(state.done));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // today still open
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const doneCount = items => items.filter(i => state.done[i.id]).length;

function nextAfter(item) {
  const at = MAIN.indexOf(item);
  return [...MAIN.slice(at + 1), ...MAIN.slice(0, at + 1)].find(i => !state.done[i.id] && i !== item);
}
function current() {
  const last = byId[state.last];
  if (last && !state.done[last.id]) return last;
  return nextAfter(last);
}

// ---------- shared pieces ----------
const watched = i => {
  if (state.done[i.id]) return 100;
  const len = (i.end || (i.start || 0) + (i.mins || 0) * 60) - (i.start || 0);
  return state.pos[i.id] && len ? Math.min(100, (state.pos[i.id] - (i.start || 0)) / len * 100) : 0;
};
const image = i => i.img || (i.yt && i.sec.id !== 'video' ? `https://i.ytimg.com/vi/${i.yt}/hqdefault.jpg` : '');
function poster(i) {
  const img = image(i);
  const word = i.sec.id === 'video' ? i.no : i.type === 'card' ? 'Q' : i.source;
  return `<span class="poster" style="--h:${i.sec.hue - (i.no * 7) % 35}">
    <span class="word${String(word).length > 3 ? ' small' : ''}">${esc(word)}</span>
    ${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
    ${state.done[i.id] ? '<span class="tick" role="img" aria-label="已完成">✓</span>' : ''}
    ${watched(i) ? `<span class="bar"><i style="width:${watched(i)}%"></i></span>` : ''}
  </span>`;
}
const card = i => `<a class="card" href="#/watch/${i.id}">${poster(i)}<b>${esc(i.title)}</b>${i.hook ? `<span class="hook">${esc(i.hook)}</span>` : ''}<small>${esc(meta(i))}</small></a>`;
const hours = items => Math.round(items.reduce((t, i) => t + (i.mins || 0), 0) / 30) / 2; // nearest half hour
const row = (title, sub, items) => `<section class="row">
  <h2>${esc(title)} <small>${esc(sub)}</small></h2>
  <div class="track-wrap">
    <button class="arrow" data-dir="-1" aria-label="往左捲">‹</button>
    <div class="track">${items.map(card).join('')}</div>
    <button class="arrow right" data-dir="1" aria-label="往右捲">›</button>
  </div></section>`;

function renderOverall() {
  const n = doneCount(MAIN);
  $('#overall').innerHTML = n ? `<span>已完成 ${n} / ${MAIN.length} 關</span><span class="meter"><i style="width:${n / MAIN.length * 100}%"></i></span>` : '';
}

// ---------- home ----------
function home() {
  const now = current();
  const continuing = ALL.filter(i => state.seen[i.id] && !state.done[i.id] && !state.weak[i.id] && i !== now)
    .sort((a, b) => state.seen[b.id] - state.seen[a.id]);
  const again = ALL.filter(i => state.weak[i.id] && !state.done[i.id]).sort((a, b) => state.weak[a.id] - state.weak[b.id]);
  const started = now && state.seen[now.id];
  const bg = now && (image(now) || (now.yt && `https://i.ytimg.com/vi/${now.yt}/maxresdefault.jpg`));
  app.innerHTML = `
    <section class="hero" style="--h:${now ? now.sec.hue : 160}">
      ${bg ? `<img class="bg" src="${esc(bg)}" alt="" onerror="this.remove()">` : ''}
      <div class="hero-text">${now ? `
        <p class="eyebrow">${started ? '繼續看' : state.last ? '下一個' : '從這裡開始'} · ${esc(meta(now))}</p>
        <h1>${esc(now.title)}</h1>
        <p class="why">${esc(now.hook || now.why)}</p>
        ${doneCount(MAIN) ? '' : `<p class="intro"><b>RAG（檢索增強生成）</b>：讓 LLM（ChatGPT 這類大型語言模型）回答前，先去翻你的資料，像開書考試。不需要 AI 背景，從第 1 集看起就好。
          <a href="#/map/bridge">有資料或 ML 背景？看對照表和快速路線 ›</a></p>`}
        <a class="btn primary big" href="#/watch/${now.id}">▶ ${started ? '繼續' : '開始'}</a>` : `
        <h1>主線全部完成！</h1>
        <p class="why">想複習就挑一張面試翻卡，想再深入就看選讀。</p>
        <a class="btn primary big" href="#/watch/q1">▶ 複習翻卡</a>`}
      </div>
    </section>
    <div class="rows">
      ${continuing.length ? row('接著看', '', continuing) : ''}
      ${again.length ? row('再練一次', '翻卡時按了「還不熟」的', again) : ''}
      ${SECTIONS.map(s => row(s.title, s.sub, s.items)).join('')}
    </div>`;
}

// ---------- map ----------
function map(openBridge) {
  const now = current(), days = streak();
  const notes = ALL.filter(i => state.notes[i.id]);
  app.innerHTML = `<div class="map">
    <aside>
      <h1>主線地圖</h1>
      <p class="stat">已完成 <b>${doneCount(MAIN)}</b> / ${MAIN.length} 關</p>
      <p>全部約 ${hours(MAIN)} 小時（論文另計）。只有第 1 章是必修，約 ${hours(SECTIONS[0].items)} 小時</p>
      ${days ? `<p class="stat">連續學習 <b>${days}</b> 天</p>` : ''}
      ${now ? `<a class="btn primary" href="#/watch/${now.id}">▶ 從目前位置開始</a>` : ''}
      <nav>${SECTIONS.filter(s => s.main).map(s => `<button class="jump" data-jump="${s.id}" style="--h:${s.hue}">${esc(s.title)}<span>${doneCount(s.items) ? `${doneCount(s.items)}/` : ''}${s.items.length} 關</span></button>`).join('')}</nav>
      ${notes.length ? `<button class="btn" id="copy">複製全部筆記（${notes.length}）</button>` : ''}
    </aside>
    <div class="path">
      <details class="bridge"${openBridge ? ' open' : ''}><summary>有資料或 ML 背景？先看對照表和快速路線</summary>
        <dl>${BRIDGE.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        <p>快速路線（約 ${hours(FAST_TRACK.map(id => byId[id]))} 小時）：${FAST_TRACK.map(id => `<a href="#/watch/${id}">${esc(byId[id].title)}</a>`).join(' → ')}</p>
      </details>${SECTIONS.filter(s => s.main).map((s, n) => `
      <section id="sec-${s.id}" style="--h:${s.hue}">
        <header><small>第 ${n + 1} 章 · ${esc(s.tag)} · 約 ${hours(s.items) >= 1 ? `${hours(s.items)} 小時` : `${s.items.reduce((t, i) => t + (i.mins || 0), 0)} 分鐘`}</small><h2>${esc(s.title)}</h2><p>${esc(s.sub)}</p><p>${esc(s.goal)}</p></header>
        <ol>${s.items.map((i, k) => `<li style="--x:${Math.sin(k * Math.PI / 3).toFixed(2)}">
          <a href="#/watch/${i.id}" class="node${state.done[i.id] ? ' done' : ''}${i === now ? ' now' : ''}">
            <span class="dot">${state.done[i.id] ? '✓' : i === now ? '▶' : i.no}</span>
            <span class="txt"><b>${esc(i.title)}</b>${i.hook ? `<span class="hook">${esc(i.hook)}</span>` : ''}<small>${i === now ? '你在這裡 · ' : ''}${esc(meta(i))}</small></span>
          </a></li>`).join('')}</ol>
      </section>`).join('')}</div>
  </div>`;
  if (state.last) $('.node.now')?.scrollIntoView({ block: 'center' });
  const copy = $('#copy');
  if (copy) copy.onclick = async () => {
    const text = notes.map(i => `## ${i.title}\n${itemUrlFor(i)}${state.notes[i.id]}`).join('\n\n');
    try { await navigator.clipboard.writeText(text); copy.textContent = '已複製'; }
    catch { prompt('複製下面的筆記：', text); }
  };
}
const itemUrlFor = i => i.type === 'card' ? '' : `${itemUrl(i)}\n`;

// ---------- watch ----------
let stopVideo = () => {};

function watch(item) {
  if (item.sec.main) state.last = item.id;
  state.seen[item.id] = Date.now();
  save();
  document.title = `${item.title} · RAGFLIX`;
  app.innerHTML = `<div class="watch">
    <div class="left">
      <div class="stage ${item.type}" id="stage">${stage(item)}</div>
      <div class="head">
        <div><p class="eyebrow">${esc(item.sec.title)} · ${esc(meta(item))}</p><h1>${esc(item.title)}</h1>
        <p class="why">${item.type === 'card' ? '' : `${esc(item.hook || item.why)} <span class="src">${esc(item.source)}</span>`}</p>
        ${item.type === 'video' ? `<p class="vinfo">${item.lang === 'zh' ? '中文' : '英文 · 可開 CC 字幕'}${item.yt === RAG_VIDEO ? ` · 這集只播 ${item.mins} 分鐘，播完會自動停下來做測驗` : ''}</p>` : ''}</div>
        <div class="actions" id="actions"></div>
      </div>
      <div class="below">
        ${item.quiz ? '<section class="quiz" id="quiz" hidden></section>' : ''}
        ${item.qs ? `<section><h2>帶著這個問題看</h2><ul>${item.qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul></section>` : ''}
        ${item.links?.length ? `<section><h2>延伸</h2><ul>${item.links.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></section>` : ''}
        <section><h2><label for="note">筆記</label></h2>
          <textarea id="note" rows="3" placeholder="一句話就好，會自動儲存在這個瀏覽器"></textarea></section>
      </div>
    </div>
    <aside class="next"><h2>${esc(item.sec.title)}</h2><div class="list" id="list"></div></aside>
  </div>`;
  const note = $('#note');
  note.value = state.notes[item.id] || '';
  note.oninput = () => {
    if (note.value.trim()) state.notes[item.id] = note.value; else delete state.notes[item.id];
    save();
  };
  refresh(item);
  const list = $('#list'), here = $('.on', list);
  list.scrollTop = here.offsetTop - list.offsetTop - 60;
  if (item.type === 'video') trackVideo(item);
  if (item.type === 'card') {
    $('#flip').onclick = () => { $('#stage').classList.add('flipped'); $('#flip').remove(); $('#got').focus(); };
    $('#got').onclick = () => complete(item);
    $('#weak').onclick = () => {
      state.weak[item.id] = Date.now();
      delete state.done[item.id]; // reviewing a done card and missing it brings it back
      save();
      refresh(item);
      showNext(item, '已放進首頁的「再練一次」，之後會再出現');
    };
  }
}

function stage(i) {
  if (i.type === 'video') {
    const end = i.end || (i.start || 0) + i.mins * 60;
    const pos = state.pos[i.id];
    const from = Math.floor(pos && pos < end - 15 ? pos : i.start || 0);
    const q = new URLSearchParams({ start: from, autoplay: 1, playsinline: 1, rel: 0, hl: 'zh-TW', cc_load_policy: 1, enablejsapi: 1, origin: location.origin });
    if (i.end) q.set('end', i.end);
    return `<iframe id="player" title="${esc(i.title)}" src="https://www.youtube-nocookie.com/embed/${i.yt}?${esc(q)}"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }
  if (i.type === 'article') return `<iframe title="${esc(i.title)}" src="${esc(i.url)}" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"></iframe>`;
  if (i.type === 'link') return `<div class="cover" style="--h:${i.sec.hue}">${image(i) ? `<img src="${esc(image(i))}" alt="" onerror="this.remove()">` : ''}
    <div><p>這篇要到原網站看${i.mins ? `（約 ${i.mins} 分鐘）` : ''}，看完回來按「${doneLabel(i)}」</p>${i.note ? `<p class="note">${esc(i.note)}</p>` : ''}<a class="btn primary big" href="${esc(i.url)}" target="_blank" rel="noopener">去 ${esc(i.source)} 看 ↗</a></div></div>`;
  return `<div class="flash"><p class="q">${esc(i.qZh)}</p><p class="q en" lang="en">${esc(i.qEn)}</p>
    <button class="btn primary big" id="flip">看答案</button>
    <div class="answer"><p>${esc(i.aZh)}</p><details><summary>英文版答案</summary><p lang="en">${esc(i.aEn)}</p></details>
      <p class="self">講得出來嗎？<button class="btn primary" id="got">講得出來 ✓</button><button class="btn" id="weak">還不熟，之後再練</button></p></div></div>`;
}

// Redraws everything that depends on progress, without touching the stage.
function refresh(item) {
  renderOverall();
  const done = state.done[item.id], next = nextAfter(item);
  $('#actions').innerHTML = `
    ${item.type === 'card' && !done ? '' : `<button class="btn${done ? ' is-done' : ' primary'}" id="toggle">${done ? '✓ 已完成' : doneLabel(item)}</button>`}
    ${next ? `<a class="btn${done ? ' primary' : ''}" href="#/watch/${next.id}">下一個 ›</a>` : ''}
    ${item.type === 'card' ? '' : `<a class="btn ghost" href="${esc(itemUrl(item))}" target="_blank" rel="noopener">原始網頁 ↗</a>`}
    ${item.quiz && !done ? '<small class="skip">已經會了？不用看完，直接做測驗，答對 2 題就過關</small>' : ''}`;
  const toggle = $('#toggle'); // cards are marked done only by self-grading after the flip
  if (toggle) toggle.onclick = () => {
    if (done) { delete state.done[item.id]; save(); refresh(item); } else if (item.quiz) openQuiz(item, true); else complete(item);
  };
  $('#list').innerHTML = item.sec.items.map(i => `<a href="#/watch/${i.id}" class="mini${i === item ? ' on' : ''}"${i === item ? ' aria-current="true"' : ''}>${poster(i)}<span><b>${esc(i.title)}</b><small>${esc(meta(i))}</small></span></a>`).join('');
}

function complete(item) {
  state.done[item.id] ||= dayKey();
  delete state.pos[item.id];
  delete state.weak[item.id];
  save();
  refresh(item);
  showNext(item, `完成！已完成 ${doneCount(MAIN)} 關`);
}

function showNext(item, msg) {
  const next = nextAfter(item);
  $('.finish')?.remove();
  $('#stage').insertAdjacentHTML('beforeend', `<div class="finish" role="status"><p>${esc(msg)}</p>
    ${next ? `<h2>${esc(next.title)}</h2><p>${esc(next.hook || meta(next))}</p><a class="btn primary big" href="#/watch/${next.id}">▶ 下一個</a>` : state.done[item.id] ? '<h2>主線全部完成！</h2>' : ''}
    <button class="btn ghost" id="stay">留在這裡</button></div>`);
  $('#stay').onclick = () => $('.finish').remove();
}

// ---------- quiz: 2 of 3 right marks the item done ----------
let seek = null; // set by trackVideo once the player is ready
const mmss = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

function openQuiz(item, scroll) {
  const box = $('#quiz');
  if (!box || state.done[item.id] || (!box.hidden && !box.dataset.graded)) return box?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const qs = item.quiz.map(q => ({ ...q, opts: shuffle(q.a) }));
  delete box.dataset.graded;
  box.hidden = false;
  box.innerHTML = `<h2>小測驗：答對 2 題就過關</h2>
    ${qs.map((q, n) => `<fieldset class="qq"><legend>${n + 1}. ${esc(q.q)}</legend>
      ${q.opts.map(o => `<label><input type="radio" name="qq${n}" value="${esc(o)}"> <span>${esc(o)}</span></label>`).join('')}
      <p class="fb" hidden></p></fieldset>`).join('')}
    <div class="qbar"><button class="btn primary" id="grade" disabled>交卷</button><small id="left">還有 ${qs.length} 題沒答</small></div>`;
  box.onchange = () => {
    const left = qs.filter((q, n) => !$(`input[name="qq${n}"]:checked`, box)).length;
    $('#grade').disabled = left > 0;
    $('#left').textContent = left ? `還有 ${left} 題沒答` : '';
  };
  $('#grade').onclick = () => {
    const ok = qs.map((q, n) => $(`input[name="qq${n}"]:checked`, box).value === q.a[0]);
    const right = ok.filter(Boolean).length, pass = right >= 2;
    // Answers are revealed only on a pass; on a fail, the way to the answer is the source itself.
    qs.forEach((q, n) => {
      const set = $(`fieldset:nth-of-type(${n + 1})`, box), fb = $('.fb', set);
      set.classList.add(ok[n] ? 'ok' : 'no');
      set.querySelectorAll('input').forEach(i => {
        i.disabled = true;
        if (pass && i.value === q.a[0]) i.parentNode.classList.add('right');
        else if (i.checked && !ok[n]) i.parentNode.classList.add('wrong');
      });
      fb.hidden = false;
      fb.innerHTML = ok[n] ? '✓ 答對了'
        : pass ? `✗ 正確答案：${esc(q.a[0])}`
        : q.at == null ? `✗ 答錯了 <a class="btn ghost" href="${esc(`${item.url}#:~:text=${encodeURIComponent(q.src).replace(/-/g, '%2D')}`)}" target="_blank" rel="noopener">到原文看這段 ↗</a>`
        : seek ? `✗ 答錯了 <button class="btn ghost" data-seek="${q.at}">回去看這段（${mmss(q.at)}）</button>`
        : `✗ 答錯了，答案在影片 ${mmss(q.at)} 附近`;
    });
    box.dataset.graded = '1';
    const next = pass && nextAfter(item);
    $('.qbar', box).innerHTML = `<span role="status" tabindex="-1">答對 ${right} / ${qs.length} 題，${pass ? '過關！' : '要答對 2 題才過關。回去看看答錯的部分，再試一次'}</span>
      ${!pass ? '<button class="btn primary" id="retry">再試一次</button>' : next ? `<a class="btn primary" href="#/watch/${next.id}">下一個：${esc(next.title)} ›</a>` : ''}`;
    if (pass) complete(item);
    $('.qbar span', box).focus({ preventScroll: true });
    if (!pass) $('#retry').onclick = () => { openQuiz(item, true); $('#quiz input').focus({ preventScroll: true }); };
  };
  box.onclick = e => {
    const b = e.target.closest('[data-seek]');
    if (b && seek) { seek(+b.dataset.seek); $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  if (scroll) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// The iframe plays without the API; the API only adds resume and auto-complete.
let ytApi;
const loadYT = () => ytApi ||= new Promise(resolve => {
  window.onYouTubeIframeAPIReady = () => resolve(window.YT);
  document.head.append(Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api' }));
});
async function trackVideo(item) {
  let timer, alive = true;
  stopVideo = () => { alive = false; seek = null; clearInterval(timer); };
  const YT = await loadYT();
  if (!alive) return;
  const finish = player => {
    if (!alive || state.done[item.id]) return; // re-firing only reopens a graded quiz
    player.pauseVideo();
    if (item.quiz) openQuiz(item, true); else complete(item);
  };
  const player = new YT.Player('player', { events: {
    onStateChange: e => { if (e.data === YT.PlayerState.ENDED) finish(player); },
    onReady: () => { if (!alive) return; seek = t => { player.seekTo(t, true); player.playVideo(); }; timer = setInterval(() => {
      const t = player.getCurrentTime();
      if (player.getPlayerState() !== YT.PlayerState.PLAYING) return;
      if (item.end && t >= item.end - 1 && t < item.end + 3) return finish(player);
      if (!state.done[item.id] && t > (item.start || 0) + 5 && (!item.end || t < item.end)) { state.pos[item.id] = t; save(); }
    }, 1000); },
  } });
}

// ---------- router ----------
const scrolls = {}; // scroll position per page, restored on back/forward
let here = location.hash, viaLink = true;
function route() {
  stopVideo();
  stopVideo = () => {};
  const [, page, id] = location.hash.split('/');
  document.title = 'RAGFLIX';
  if (viaLink) window.scrollTo(0, 0); // before rendering: map() scrolls to the current node
  if (page === 'watch' && byId[id]) watch(byId[id]);
  else if (page === 'map') map(id === 'bridge');
  else home();
  renderOverall();
  document.querySelectorAll('[data-nav]').forEach(a => {
    const on = a.dataset.nav === (page === 'map' ? 'map' : page === 'watch' ? '' : 'home');
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (!viaLink) window.scrollTo(0, scrolls[location.hash] || 0);
  here = location.hash;
  viaLink = false;
}
document.addEventListener('click', e => {
  if (e.target.closest('a[href^="#"]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { scrolls[here] = scrollY; viaLink = true; }
}, true);
app.addEventListener('click', e => {
  const arrow = e.target.closest('.arrow');
  if (arrow) { const t = $('.track', arrow.parentNode); t.scrollBy({ left: arrow.dataset.dir * t.clientWidth * .8, behavior: 'smooth' }); }
  const jump = e.target.closest('[data-jump]');
  if (jump) $(`#sec-${jump.dataset.jump}`).scrollIntoView({ behavior: 'smooth' });
});
window.addEventListener('hashchange', () => { route(); $('h1', app)?.setAttribute('tabindex', '-1'); $('h1', app)?.focus({ preventScroll: true }); });
route();
