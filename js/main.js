(() => {
const D = window.CRAFT;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = !rm;
if (motion) document.documentElement.classList.add('motion');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const pad = n => String(n).padStart(2, '0');
const svcImg = (id, i) => `img/services/${id}/${pad(i + 1)}.webp`;
const isNarrow = () => innerWidth <= 900;
let vw = innerWidth, vh = innerHeight;

/* ---------- opening: drawn on load ---------- */
const intro = $('#top'), pin = $('#introPin'), heroLogo = $('#heroLogo'), stageEl = $('#logoStage');
requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add('go')));

/* ---------- top bar & menu ---------- */
const top = $('#topbar'), menuBtn = $('#menuBtn'), menu = $('#mobileMenu');
let lastY = scrollY, menuOpen = false;
const introEnd = () => intro.offsetTop + intro.offsetHeight - 80;
function topbar() {
  const y = scrollY, past = y > introEnd();
  top.classList.toggle('light', past);
  top.classList.toggle('hide', past && y > lastY + 2 && y > introEnd() + vh * .5 && !menuOpen);
  lastY = y;
}
function setMenu(o) { menuOpen = o; menu.hidden = !o; menuBtn.setAttribute('aria-expanded', o); top.classList.toggle('light', o || scrollY > introEnd()); document.documentElement.style.overflow = o ? 'hidden' : ''; }
menuBtn.addEventListener('click', () => setMenu(!menuOpen));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
const navLinks = $$('.top-nav a');
const secObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('cur', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
['work', 'about', 'services', 'reviews', 'contact'].forEach(id => secObs.observe(document.getElementById(id)));

/* ---------- reveals ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
const watch = el => motion ? io.observe(el) : el.classList.add('in');

/* ---------- the works board ---------- */
/* order of the projects, and the work shown first – the project's logo where it has one */
const BOARD = [{ p: 4, cover: 0 }, { p: 0, cover: 0 }, { p: 1, cover: 0 }, { p: 6, cover: 4 }, { p: 5, cover: 0 }, { p: 2, cover: 0 }];
BOARD.forEach(b => { D.projects[b.p].outside = -1; });
/* one line about each project, matched by its name or by its image folder */
const ABOUT = [
  [/טסטי|tasty/i, 'מגשי עוגות ביתיות לשמחות'],
  [/שנה[ _-]*ראשונה|shana/i, 'רשימת דיוור עם מיתוגים ורעיונות לכל ארוחה ויציאה בשנה הראשונה מהחתונה'],
  [/קונטרטל|אופיס|office|contr?at|konter/i, 'שירותי משרד במיקור חוץ'],
  [/מרחב ללב|lalev|la-lev/i, 'טיפול רגשי – מרחב להקשבה, הכלה והבנת המטופל מעבר למילים'],
  [/נעמי|יונגרי|naomi|yungr/i, 'אדריכלות ועיצוב פנים. תכנון מדוייק ועיצוב חם, נוח וביתי.']
];
const about = p => { const byName = ABOUT.find(a => a[0].test(p.name)); const hit = byName || ABOUT.find(a => a[0].test(p.items.map(x => x[0] + ' ' + x[1]).join(' '))); return hit ? hit[1] : ''; };
const stripsBox = $('#strips');
const projList = p => p.items.map(x => ({ src: x[0], label: x[1], title: p.name, w: x[2], h: x[3] }));
const stripOrder = b => { const it = D.projects[b.p].items.map((x, i) => i); return [b.cover, ...it.filter(i => i !== b.cover)]; };
stripsBox.innerHTML = BOARD.map(b => {
  const pr = D.projects[b.p], order = stripOrder(b);
  return `<article class="strip" data-p="${b.p}" aria-label="${pr.name}">
    <header class="st-head"><h3 class="st-name">${pr.name}</h3>${about(pr) ? `<p class="st-desc">${about(pr)}</p>` : ''}<button class="st-all" data-all="${b.p}">לכל העבודות ←</button></header>
    <div class="st-track" tabindex="0" role="group" aria-label="העבודות של ${pr.name} – גוררים הצידה לעוד">${order.map((idx, n) => { const c = pr.items[idx]; return `<button class="it" data-i="${idx}" style="aspect-ratio:${c[2]}/${c[3]};--n:${Math.min(n, 7)}" aria-label="הגדלת ${pr.name} – ${c[1]}"><span class="c-paint" aria-hidden="true"></span><img src="${c[0]}" alt="${pr.name} – ${c[1]}" width="${c[2]}" height="${c[3]}" loading="eager" decoding="async" draggable="false"></button>`; }).join('')}</div>
    <div class="st-foot"><span class="st-bar" aria-hidden="true"><i></i></span><span class="st-arrows"><button class="st-prev" aria-label="הקודמת">→</button><button class="st-next" aria-label="הבאה">←</button></span></div>
  </article>`;
}).join('');
$$('.strip', stripsBox).forEach((st, si) => {
  watch(st);
  new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { st.classList.add('in'); ob.disconnect(); } }), { rootMargin: '0px 0px 18% 0px' }).observe(st);
  const track = $('.st-track', st), bar = $('.st-bar', st), prev = $('.st-prev', st), next = $('.st-next', st), pr = D.projects[+st.dataset.p];
  const list = projList(pr), orig = [...track.children];
  const sgn = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
  /* endless loop: the works repeat, so after the last one the first comes back */
  let setW = 0, pos = 0, lastSet = 0, hover = false, visible = false, until = 0, anim = null, last = 0, looping = false;
  const SPEED = isNarrow() ? 44 : 62, DIR = si % 2 ? -1 : 1; /* pixels per second; every other strip drifts the other way */
  let spd = 1, lastY = scrollY;
  function build() {
    [...track.children].slice(orig.length).forEach(c => c.remove());
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    setW = orig.reduce((s, el) => s + el.getBoundingClientRect().width + gap, 0);
    looping = setW > track.clientWidth * 1.05;
    st.classList.toggle('fits', !looping);
    if (!looping) { track.scrollLeft = 0; return; }
    const sets = 2 + Math.ceil(track.clientWidth / setW);
    for (let k = 0; k < sets; k++) orig.forEach(el => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.appendChild(c); });
    pos = setW; track.scrollLeft = sgn * pos; lastSet = Math.abs(track.scrollLeft);
  }
  const wrap = () => { if (pos >= 2 * setW) pos -= setW; else if (pos < setW) pos += setW; };
  const apply = () => { track.scrollLeft = sgn * pos; lastSet = Math.abs(track.scrollLeft); progress(); };
  function progress() {
    const w = Math.min(1, track.clientWidth / setW), r = ((pos - setW) % setW + setW) % setW / setW;
    bar.style.setProperty('--w', (w * 100).toFixed(1) + '%'); bar.style.setProperty('--p', r.toFixed(3));
  }
  const pause = ms => { until = performance.now() + ms; };
  const step = d => { if (!looping) return; pause(4000); anim = { from: pos, to: pos + d * track.clientWidth * .8, t0: performance.now(), dur: rm ? 1 : 650 }; };
  prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', () => {
    if (!looping) return;
    const now = Math.abs(track.scrollLeft);
    if (Math.abs(now - lastSet) > 1.5) { /* the visitor scrolled it */
      anim = null; pause(3500); pos = now;
      if (pos >= 2 * setW || pos < setW) { wrap(); apply(); } else { lastSet = now; progress(); }
    }
  }, { passive: true });
  track.addEventListener('mouseenter', () => { hover = true; });
  track.addEventListener('mouseleave', () => { hover = false; });
  ['keydown', 'focusin'].forEach(ev => track.addEventListener(ev, () => pause(3500), { passive: true }));
  track.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) pause(3500); }, { passive: true });
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; })).observe(st);
  /* mouse drag (touch scrolls natively) */
  let lx = 0, down = false, drag = false, moved = false;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = true; drag = false; moved = false; lx = e.clientX; });
  track.addEventListener('pointermove', e => {
    if (!down) return; const dx = e.clientX - lx;
    if (!drag && Math.abs(dx) > 6) { drag = true; moved = true; track.classList.add('drag'); try { track.setPointerCapture(e.pointerId); } catch (_) {} }
    if (drag) { track.scrollLeft -= dx; lx = e.clientX; pause(3500); }
  });
  const end = () => { down = false; if (drag) { drag = false; track.classList.remove('drag'); } };
  track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
  track.addEventListener('click', e => {
    if (moved) { moved = false; e.preventDefault(); return; }
    const it = e.target.closest('.it'); if (it) openLb(list, +it.dataset.i);
  });
  /* one engine per strip: gentle drift, or the eased step of an arrow */
  function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const dy = scrollY - lastY; lastY = scrollY;
    if (!looping || !visible || document.hidden) return;
    if (anim) {
      const k = clamp((t - anim.t0) / anim.dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
      pos = anim.from + (anim.to - anim.from) * e; wrap(); if (k >= 1) anim = null; apply(); return;
    }
    if (!motion || down || t < until || !sheet.hidden || !lb.hidden || document.activeElement === prev || document.activeElement === next) return;
    spd += ((hover ? .25 : 1) - spd) * Math.min(1, dt * 7); /* slows down under the mouse, never stops */
    pos += DIR * (SPEED * spd * dt + clamp(dy, -90, 90) * .5); wrap(); apply(); /* and the page scroll gives it a push */
  }
  const rebuild = () => { build(); progress(); };
  Promise.all([document.fonts ? document.fonts.ready : 0]).then(rebuild);
  rebuild();
  let rzS; addEventListener('resize', () => { clearTimeout(rzS); rzS = setTimeout(rebuild, 250); });
  requestAnimationFrame(t => { last = t; tick(t); });
});
stripsBox.addEventListener('click', e => { const a = e.target.closest('[data-all]'); if (a) openProject(+a.dataset.all); });


/* ---------- a small bubble that follows the mouse over a work ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && motion) {
  const bub = document.createElement('div'); bub.className = 'bubble'; bub.setAttribute('aria-hidden', 'true'); bub.textContent = 'הגדלה'; document.body.appendChild(bub);
  document.documentElement.classList.add('has-bubble');
  let bx = -200, by = -200, tx2 = -200, ty2 = -200, on = false;
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx2 = e.clientX; ty2 = e.clientY; const over = !!e.target.closest('.it') && !e.target.closest('.st-track.drag'); if (over !== on) { on = over; bub.classList.toggle('on', on); } });
  document.addEventListener('pointerleave', () => { on = false; bub.classList.remove('on'); });
  (function loopB() { bx += (tx2 - bx) * .22; by += (ty2 - by) * .22; bub.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px) translate(-50%,-50%)`; requestAnimationFrame(loopB); })();
}

/* ---------- enlarged view of one work ---------- */
const lb = $('#lb'), lbImg = $('#lbImg');
let lbList = [], lbI = 0, lbFocus = null, lbOverflow = '', engaged = false;
function lbShow(i, anim) {
  lbI = (i + lbList.length) % lbList.length; const w = lbList[lbI];
  const put = () => {
    lbImg.onload = () => lb.classList.remove('swap');
    lbImg.src = w.src; lbImg.alt = w.title + ' – ' + w.label; lbImg.width = w.w; lbImg.height = w.h;
    $('#lbTitle').textContent = w.title; $('#lbCap').textContent = w.label; $('#lbCount').textContent = '';
    [1, -1].forEach(d => { const n = lbList[(lbI + d + lbList.length) % lbList.length]; if (n) (new Image()).src = n.src; });
  };
  if (!anim || !motion) { put(); lb.classList.remove('swap'); return; }
  lb.classList.add('swap'); setTimeout(put, 200);
}
function openLb(list, i) {
  engaged = true;
  lbList = list; lbFocus = document.activeElement; lbOverflow = document.documentElement.style.overflow;
  lb.hidden = false; document.documentElement.style.overflow = 'hidden';
  const one = list.length < 2; $('#lbPrev').hidden = one; $('#lbNext').hidden = one;
  lbShow(i, false); lb.offsetWidth; lb.classList.add('on'); $('#lbX').focus({ preventScroll: true });
}
function closeLb() {
  if (lb.hidden) return; lb.classList.remove('on'); lb.hidden = true; document.documentElement.style.overflow = lbOverflow;
  lbFocus && lbFocus.focus && lbFocus.focus({ preventScroll: true });
}
$('#lbX').addEventListener('click', closeLb);
$('#lbPrev').addEventListener('click', () => lbShow(lbI - 1, true));
$('#lbNext').addEventListener('click', () => lbShow(lbI + 1, true));
lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lbFig') closeLb(); });
let tx = 0, ty = 0;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && lbList.length > 1) lbShow(lbI + (dx < 0 ? 1 : -1), true); }, { passive: true });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); closeLb(); }
  else if (e.key === 'ArrowLeft' && lbList.length > 1) lbShow(lbI + 1, true);
  else if (e.key === 'ArrowRight' && lbList.length > 1) lbShow(lbI - 1, true);
  else if (e.key === 'Tab') { const f = [$('#lbX'), $('#lbPrev'), $('#lbNext')].filter(x => !x.hidden); const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
}, true);

/* rows of equal height that fill the width exactly, so every gap is the same */
function justify(box, target) {
  const kids = [...box.children]; if (!kids.length || !box.clientWidth) return;
  const cs = getComputedStyle(box), W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1, g = parseFloat(cs.columnGap) || 0;
  const ar = kids.map(k => { const i = k.querySelector('img'); return (+i.getAttribute('width')) / (+i.getAttribute('height')) || 1; });
  const n = ar.length, best = [0], cut = [0];
  for (let j = 1; j <= n; j++) {
    best[j] = Infinity;
    for (let i = j - 1, sum = 0; i >= 0 && j - i <= 6; i--) {
      sum += ar[i];
      const h = (W - g * (j - i - 1)) / sum;
      let c = Math.pow((h - target) / target, 2);
      if (j === n && h > target) c *= .25; /* a short last row may stay a little taller */
      if (h > target * 1.9) c += 4;
      if (best[i] + c < best[j]) { best[j] = best[i] + c; cut[j] = i; }
    }
  }
  const rows = []; for (let j = n; j > 0; j = cut[j]) rows.unshift([cut[j], j]);
  rows.forEach(([a, b]) => {
    let sum = 0; for (let i = a; i < b; i++) sum += ar[i];
    const h = Math.min((W - g * (b - a - 1)) / sum, target * 1.9);
    for (let i = a; i < b; i++) { kids[i].style.width = (ar[i] * h).toFixed(2) + 'px'; kids[i].style.height = h.toFixed(2) + 'px'; }
  });
}
const layoutAll = () => {
  const nar = isNarrow();
  if (!sheet.hidden) justify(sWorks, nar ? 170 : 300);
};

/* ---------- project / service page ---------- */
const sheet = $('#sheet'), sWorks = $('#sWorks');
let lastFocus = null, current = null, sheetList = [];
function fill(kind, idx) {
  if (kind === 'p') {
    const p = D.projects[idx];
    $('#sKick').textContent = 'פרויקט'; $('#sTitle').textContent = p.name;
    $('#sList').textContent = about(p) || p.items.map(x => x[1]).join(' · ');
    $('#sCount').textContent = '';
    sheetList = projList(p);
    sWorks.innerHTML = p.items.map((x, i) => `<figure class="s-work" data-i="${i}" tabindex="0" role="button" aria-label="הגדלת ${p.name} – ${x[1]}"><span class="sw-img"><img src="${x[0]}" alt="${p.name} – ${x[1]}" width="${x[2]}" height="${x[3]}" loading="lazy" decoding="async"></span><figcaption>${x[1]}</figcaption></figure>`).join('');
    requestAnimationFrame(layoutAll);
    const nx = (idx + 1) % D.projects.length;
    $('#sNextWrap').hidden = false; $('#sNext').textContent = D.projects[nx].name + ' ←'; $('#sNext').onclick = () => go('p', nx);
  } else {
    const s = D.services.find(x => x.id === idx);
    $('#sKick').textContent = 'שירות'; $('#sTitle').textContent = s.name; $('#sList').textContent = s.desc;
    $('#sCount').textContent = '';
    sheetList = s.items.map((d, i) => ({ src: svcImg(s.id, i), label: '', title: s.name, w: d[0], h: d[1] }));
    sWorks.innerHTML = s.items.map((d, i) => `<figure class="s-work" data-i="${i}" tabindex="0" role="button" aria-label="הגדלת עבודה מתוך ${s.name}"><span class="sw-img"><img src="${svcImg(s.id, i)}" alt="עבודה בתחום ${s.name}" width="${d[0]}" height="${d[1]}" loading="lazy" decoding="async"></span></figure>`).join('');
    requestAnimationFrame(layoutAll);
    const k = D.services.indexOf(s), nx = D.services[(k + 1) % D.services.length];
    $('#sNextWrap').hidden = false; $('#sNext').textContent = nx.name + ' ←'; $('#sNext').onclick = () => go('s', nx.id);
  }
}
sWorks.addEventListener('click', e => { const f = e.target.closest('.s-work'); if (f) openLb(sheetList, +f.dataset.i); });
sWorks.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('s-work')) { e.preventDefault(); openLb(sheetList, +e.target.dataset.i); } });
function show(kind, idx) {
  engaged = true;
  if (sheet.hidden) lastFocus = document.activeElement;
  current = [kind, idx];
  sheet.classList.remove('opening'); sheet.hidden = false; sheet.offsetWidth;
  if (motion) { sheet.classList.add('opening'); setTimeout(() => { fill(kind, idx); sheet.scrollTop = 0; }, 460); } else { fill(kind, idx); sheet.scrollTop = 0; }
  document.documentElement.style.overflow = 'hidden';
  setTimeout(() => $('#sClose').focus({ preventScroll: true }), motion ? 520 : 0);
}
function hide() {
  if (sheet.hidden) return;
  sheet.hidden = true; sheet.classList.remove('opening'); current = null;
  document.documentElement.style.overflow = '';
  lastFocus && lastFocus.focus({ preventScroll: true });
}
const hashFor = (kind, idx) => kind === 'p' ? '#project-' + (idx + 1) : '#service-' + idx;
function go(kind, idx) { if (location.hash !== hashFor(kind, idx)) location.hash = hashFor(kind, idx); else show(kind, idx); }
const openProject = i => go('p', i), openService = id => go('s', id);
function route() {
  const m = location.hash.match(/^#project-(\d)$/), s = location.hash.match(/^#service-([a-z]+)$/);
  if (m && D.projects[m[1] - 1]) show('p', m[1] - 1);
  else if (s && D.services.some(x => x.id === s[1])) show('s', s[1]);
  else hide();
}
addEventListener('hashchange', route);
$('#sClose').addEventListener('click', () => { try { history.pushState(null, '', location.pathname + location.search + '#work'); } catch (e) {} hide(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!sheet.hidden) $('#sClose').click(); if (menuOpen) setMenu(false); } });

/* ---------- services ---------- */
const row = $('#svcRow');
row.innerHTML = D.services.map((s, i) => {
  const d = s.items[s.peek];
  return `<button class="svc${i === 0 ? ' on' : ''}" data-s="${s.id}" style="--sbg:${s.bg};--sfg:${s.fg};transition-delay:${i * .08}s" aria-label="${s.name} – לצפייה בעבודות">
    <span class="svc-name">${s.name}</span>
    <span class="svc-body"><strong>${s.name}</strong><span class="svc-desc">${s.desc}</span><span class="svc-go">לצפייה בעבודות ←</span></span>
    <img class="svc-a" src="img/logo-a.webp" alt="" width="378" height="449"></button>`;
}).join('');
const svcs = $$('.svc'); let svcTouched = false, svcTimer;
const act = k => svcs.forEach((b, j) => b.classList.toggle('on', j === k));
svcs.forEach((b, k) => {
  b.addEventListener('mouseenter', () => { svcTouched = true; act(k); });
  b.addEventListener('focus', () => { svcTouched = true; act(k); });
  b.addEventListener('click', () => openService(b.dataset.s));
});
watch(row);
if (motion && !isNarrow()) {
  let si = 0;
  new IntersectionObserver(es => es.forEach(e => { clearInterval(svcTimer); if (e.isIntersecting) svcTimer = setInterval(() => { if (!svcTouched) act(si = (si + 1) % svcs.length); }, 3800); }), { threshold: .4 }).observe(row);
}

/* ---------- quick way into each field of work ---------- */
$('#catsRow').innerHTML = D.services.map((s, i) => `<button class="cat" data-s="${s.id}" style="--sbg:${s.bg};--sfg:${s.fg};--i:${i}" aria-label="${s.name}">${s.name}</button>`).join('');
$('#catsRow').addEventListener('click', e => { const b = e.target.closest('.cat'); if (b) openService(b.dataset.s); });

/* ---------- clients ---------- */
$('#clientsRow').innerHTML = D.clients.map((c, n) => `<figure class="client" style="--cbg:${c[4]};--d:${((n % 4) * .08).toFixed(2)}s"><img src="${c[0]}" alt="לוגו – ${c[1]}" width="${c[2]}" height="${c[3]}" loading="lazy" decoding="async"></figure>`).join('');
$$('.client').forEach(el => { el.classList.add('rv'); watch(el); });

/* ---------- framed sections ---------- */
$$('.frame-block, .eyebrow').forEach(watch);

/* ---------- reviews ---------- */
const Q = D.reviews, quote = $('#quote'); let qi = 0, qTimer;
function showQ(i, anim = true) {
  qi = (i + Q.length) % Q.length;
  const put = () => { $('#qText').textContent = '“' + Q[qi][0] + '”'; $('#qName').textContent = Q[qi][1]; $('#qRole').textContent = Q[qi][2]; $('#qCount').textContent = `${qi + 1} / ${Q.length}`; quote.classList.remove('out'); };
  if (!anim || !motion) return put();
  quote.classList.add('out'); setTimeout(put, 380);
}
const restartQ = () => { clearInterval(qTimer); if (motion) qTimer = setInterval(() => showQ(qi + 1), 9000); };
$('#qPrev').addEventListener('click', () => { showQ(qi - 1); restartQ(); });
$('#qNext').addEventListener('click', () => { showQ(qi + 1); restartQ(); });
showQ(0, false);
new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? restartQ() : clearInterval(qTimer); }), { threshold: .3 }).observe($('#reviews'));

/* ---------- copy ---------- */
const toast = $('#toast'); let tt;
const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); };
$$('.copy').forEach(b => b.addEventListener('click', () => {
  const v = b.dataset.copy;
  const fb = () => { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); say('הטקסט סומן – אפשר להעתיק'); };
  try { navigator.clipboard.writeText(v).then(() => say('הועתק ✓'), fb); } catch (e) { fb(); }
}));

/* ---------- lead form: sent to Netlify, which emails it on ---------- */
const form = $('#leadForm'), fStatus = $('#fStatus');
form.addEventListener('submit', e => {
  e.preventDefault();
  const need = [['fName', 'שם'], ['fPhone', 'טלפון']].filter(([id]) => !$('#' + id).value.trim());
  $$('.f', form).forEach(f => f.classList.remove('err'));
  if (need.length) { need.forEach(([id]) => $('#' + id).closest('.f').classList.add('err')); fStatus.className = 'f-status bad'; fStatus.textContent = 'חסר: ' + need.map(n => n[1]).join(' ו') + '.'; $('#' + need[0][0]).focus(); return; }
  const btn = $('.f-send', form); btn.disabled = true; fStatus.className = 'f-status'; fStatus.textContent = 'שולחת…';
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
    .then(r => { if (!r.ok) throw 0; form.reset(); fStatus.className = 'f-status ok'; fStatus.textContent = 'תודה! הפרטים התקבלו, ואחזור אלייך בהקדם.'; })
    .catch(() => { fStatus.className = 'f-status bad'; fStatus.textContent = /netlify\.app$/.test(location.hostname) ? 'השליחה לא הצליחה. אפשר לנסות שוב או להתקשר.' : 'כאן זו תצוגה מקדימה. הטופס שולח רק באתר החי ב‑Netlify.'; })
    .finally(() => { btn.disabled = false; });
});


/* ---------- pop-up offer: once per visit, after the opening, never over another open view ---------- */
const pop = $('#pop'), popForm = $('#popForm'), pStatus = $('#pStatus');
let popFocus = null, popDone = false;
const pMail = $('#pPhone'), mailKey = pMail.name; /* the field keeps its name, so the form on Netlify still receives it */
const mailBox = pMail.closest('.f');
const relabel = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/מספר (ה)?טלפון/g, 'כתובת $1מייל').replace(/טלפון|נייד/g, 'מייל'); };
relabel($('#popCard'));
Object.assign(pMail, { type: 'email', inputMode: 'email', autocomplete: 'email', placeholder: '', dir: 'ltr' });
pMail.removeAttribute('pattern'); pMail.removeAttribute('maxlength');
const msgBox = document.createElement('label'); msgBox.className = 'f wide';
msgBox.innerHTML = '<span>מה תרצו?</span><textarea id="pMsg" rows="3" maxlength="1000"></textarea>';
mailBox.after(msgBox);
try { popDone = sessionStorage.getItem('craftPop') === '1'; } catch (e) {}
function popOpen() {
  popFocus = document.activeElement; pop.hidden = false; document.documentElement.style.overflow = 'hidden'; pop.offsetWidth; pop.classList.add('on');
  setTimeout(() => $('#pName').focus({ preventScroll: true }), motion ? 450 : 0);
}
function popClose() {
  if (pop.hidden) return; pop.classList.remove('on'); pop.hidden = true; document.documentElement.style.overflow = '';
  popDone = true; try { sessionStorage.setItem('craftPop', '1'); } catch (e) {}
  popFocus && popFocus.focus && popFocus.focus({ preventScroll: true });
}
function popTry() {
  if (popDone || !pop.hidden) return;
  const busy = !sheet.hidden || !lb.hidden || menuOpen || scrollY < introEnd() || document.hidden;
  if (busy) { setTimeout(popTry, 3000); return; }
  popOpen();
}
/* appears once the visitor has seen a few projects (scrolled to the third one) or opened a work – after a short beat, never at once.
   On a computer it also appears when the mouse heads for the top of the window, as if to leave. */
let popArmed = false;
const popArm = ms => { if (popArmed || popDone) return; popArmed = true; setTimeout(popTry, ms); };
const thirdStrip = $$('.strip', stripsBox)[2] || $$('.strip', stripsBox).pop();
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) popArm(3500); }), { threshold: .3 }).observe(thirdStrip);
const popPoll = setInterval(() => { if (popDone) clearInterval(popPoll); else if (engaged) { clearInterval(popPoll); popArm(4000); } }, 1000);
document.documentElement.addEventListener('mouseleave', e => { if (e.clientY <= 0 && scrollY > introEnd() + 200) { popArmed = true; popTry(); } });
$('#popX').addEventListener('click', popClose);
pop.addEventListener('click', e => { if (e.target === pop) popClose(); });
document.addEventListener('keydown', e => {
  if (pop.hidden) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); popClose(); }
  else if (e.key === 'Tab') { const f = $$('button,input,textarea', $('#popCard')).filter(x => x.type !== 'hidden' && x.tabIndex >= 0 && !x.closest('.hp')); const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
}, true);
popForm.addEventListener('submit', e => {
  e.preventDefault();
  const need = [['pName', 'שם'], ['pPhone', 'מייל']].filter(([id]) => !$('#' + id).value.trim());
  if (!need.length && !pMail.checkValidity()) { mailBox.classList.add('err'); pStatus.className = 'f-status bad'; pStatus.textContent = 'כתובת המייל אינה תקינה.'; pMail.focus(); return; }
  $$('.f', popForm).forEach(f => f.classList.remove('err'));
  if (need.length) { need.forEach(([id]) => $('#' + id).closest('.f').classList.add('err')); pStatus.className = 'f-status bad'; pStatus.textContent = 'חסר: ' + need.map(n => n[1]).join(' ו') + '.'; $('#' + need[0][0]).focus(); return; }
  const btn = $('.f-send', popForm); btn.disabled = true; pStatus.className = 'f-status'; pStatus.textContent = 'שולחת…';
  fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: (() => { const data = new URLSearchParams(new FormData(popForm)), msg = $('#pMsg').value.trim(); data.set(mailKey, pMail.value.trim() + (msg ? ' | מה רוצים: ' + msg : '')); return data.toString(); })() })
    .then(r => { if (!r.ok) throw 0; popForm.reset(); pStatus.className = 'f-status ok'; pStatus.textContent = 'תודה! הפרטים התקבלו, ואחזור אליכם בהקדם.'; popDone = true; try { sessionStorage.setItem('craftPop', '1'); } catch (e) {} setTimeout(popClose, 3200); })
    .catch(() => { pStatus.className = 'f-status bad'; pStatus.textContent = /netlify\.app$/.test(location.hostname) ? 'השליחה לא הצליחה. אפשר לנסות שוב או להתקשר.' : 'כאן זו תצוגה מקדימה. הטופס שולח רק באתר החי ב‑Netlify.'; })
    .finally(() => { btn.disabled = false; });
});

/* ---------- the opening move: the A is an arrow pointing to "the next art"; it launches, and its trail opens the works ---------- */
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const out3 = t => 1 - Math.pow(1 - t, 3), in3 = t => t * t * t;
const seg = (t, s, d) => clamp((t - s) / d, 0, 1);
let A = null, introLen = 0, cur = -1, tgt = 0, running = false;
const tagline = $('.tagline span'), hint = $('.hint'), marks = $$('.mark'), heroA = $('#heroA'), slogan = $('#slogan'), trail = $('#trail'), logoBox = $('#logoBox');
function measure() {
  introLen = Math.round(vh * (isNarrow() ? 1.3 : 1.5));
  intro.style.setProperty('--len', introLen + 'px');
  heroA.style.transform = ''; heroLogo.style.transform = '';
  /* measured from the logo box, not the A itself, so its landing animation cannot skew the numbers */
  const pr = pin.getBoundingClientRect(), br = logoBox.getBoundingClientRect();
  const aw = br.width * .2452, ah = aw * 449 / 378;
  A = { x: br.left - pr.left + br.width * (.3628 + .2452 / 2), top: br.top - pr.top + br.height * .0507, h: ah, w: aw, W: pr.width, H: pr.height };
}
function draw(p) {
  if (!A) return;
  intro.classList.toggle('flying', p > .002);
  /* 1 – the words step aside, the A draws back like a bow */
  const e1 = seg(p, 0, .16);
  tagline.style.transform = p > .002 ? `translateY(${-110 * out3(e1)}%)` : '';
  hint.style.opacity = 1 - seg(p, 0, .1);
  marks.forEach((m, i) => { const dx = i % 2 ? -1 : 1, dy = i < 2 ? -1 : 1; m.style.transform = p > .002 ? `translate(${dx * -50 * e1}px,${dy * 50 * e1}px) rotate(${90 * e1}deg)` : ''; m.style.opacity = p > .002 ? 1 - e1 : ''; });
  const bow = Math.sin(Math.PI * seg(p, .04, .16));
  /* 2 – launch: the A shoots up and off the screen, leaving a teal trail */
  const fly = in3(seg(p, .18, .24));
  const lift = -(A.top + A.h + 40) * fly;
  heroA.style.transform = p > .002 ? `translateY(${(lift + 10 * bow).toFixed(1)}px) scaleY(${(1 - .08 * bow + .25 * fly).toFixed(3)})` : '';
  /* the other letters part to let it through, then settle back faded */
  const part = out3(seg(p, .16, .2));
  heroLogo.style.transform = p > .002 ? `scale(${(1 - .03 * part).toFixed(3)})` : '';
  heroLogo.style.opacity = p > .002 ? (1 - seg(p, .3, .32)).toFixed(3) : '';
  /* the slogan stays on screen: this is where the arrow points */
  const sl = seg(p, .3, .14);
  slogan.style.transform = p > .002 ? `translateY(${(-18 * out3(sl)).toFixed(1)}px) scale(${(1 + .18 * out3(sl)).toFixed(3)})` : '';
  slogan.style.opacity = p > .002 ? (1 - seg(p, .74, .1)).toFixed(3) : '';
  /* trail: a line from the A's base to wherever the A is now */
  const base = A.top + A.h, aBottom = base + lift;
  const widen = ease(seg(p, .5, .3));
  const tw = lerp(4, A.W * 1.02, widen), tx = lerp(A.x, A.W / 2, widen);
  const tTop = lerp(Math.max(0, aBottom - 6), 0, widen), tBot = lerp(base, A.H, ease(seg(p, .42, .38)));
  trail.style.opacity = fly > .02 ? 1 : 0;
  trail.style.left = (tx - tw / 2).toFixed(1) + 'px'; trail.style.width = tw.toFixed(1) + 'px';
  trail.style.top = tTop.toFixed(1) + 'px'; trail.style.height = Math.max(0, tBot - tTop).toFixed(1) + 'px';
  /* 3 – the teal settles into the white sheet of the works */
  const w = seg(p, .84, .16);
  trail.style.backgroundColor = `rgb(${Math.round(lerp(45, 251, w))},${Math.round(lerp(117, 252, w))},${Math.round(lerp(103, 250, w))})`;
}
function targets() { tgt = clamp((scrollY - intro.offsetTop) / Math.max(1, introLen), 0, 1); }
function loop() {
  const d = tgt - cur;
  if (cur < 0 || Math.abs(d) < .0006) { cur = tgt; draw(cur); running = false; return; }
  cur += d * .14; draw(cur); requestAnimationFrame(loop);
}
const kick = () => { topbar(); if (!motion) return; targets(); if (!running) { running = true; requestAnimationFrame(loop); } };
addEventListener('scroll', kick, { passive: true });
$$('a[href="#work"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (menuOpen) setMenu(false); scrollTo({ top: document.getElementById('work').offsetTop - 60, behavior: rm ? 'auto' : 'smooth' }); }));

function build() { if (!motion) { topbar(); return; } measure(); targets(); cur = tgt; draw(cur); topbar(); }
const loaded = im => im.complete && im.naturalWidth ? Promise.resolve() : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); });
const logoReady = Promise.all([loaded(heroLogo), loaded($('#heroA'))]);
Promise.all([logoReady, document.fonts ? document.fonts.ready : 0]).then(build);
addEventListener('load', build);
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(innerWidth - vw) < 2 && Math.abs(innerHeight - vh) < 120) return; vw = innerWidth; vh = innerHeight; build(); }, 250); });
build(); route(); layoutAll();
addEventListener('resize', () => requestAnimationFrame(layoutAll));
if (document.fonts) document.fonts.ready.then(layoutAll);
})();
