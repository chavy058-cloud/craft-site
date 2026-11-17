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
/* order on the board, cover shown, desktop span/height, phone span/height */
/* order on the board, and the work shown outside – the project's logo where it has one */
const BOARD = [{ p: 4, cover: 0 }, { p: 0, cover: 0 }, { p: 1, cover: 0 }, { p: 6, cover: 4 }, { p: 5, cover: 0 }, { p: 2, cover: 0 }];
BOARD.forEach(b => { D.projects[b.p].outside = b.cover; });
const board = $('#board');
board.innerHTML = BOARD.map((b, n) => {
  const pr = D.projects[b.p], c = pr.items[b.cover];
  return `<button class="cell" data-p="${b.p}" style="--d:${(n * .1).toFixed(2)}s" aria-label="${pr.name} – ${pr.items.length} עבודות, לחיצה לפתיחה">
    <span class="c-media"><span class="c-paint" aria-hidden="true"></span><img src="${c[0]}" alt="${pr.name} – ${c[1]}" width="${c[2]}" height="${c[3]}" loading="lazy" decoding="async"></span>
    <span class="c-tag"><span class="c-name">${pr.name}</span><span class="c-meta">${pr.items.length} עבודות</span><img class="c-a" src="img/logo-a.webp" alt="" width="378" height="449"></span>
  </button>`;
}).join('');
$$('.cell', board).forEach(watch);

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
  justify(board, nar ? 150 : 330);
  if (!sheet.hidden) justify(sWorks, nar ? 170 : 300);
};
board.addEventListener('click', e => { const c = e.target.closest('.cell'); if (c) openProject(+c.dataset.p); });

/* ---------- project / service page ---------- */
const sheet = $('#sheet'), sWorks = $('#sWorks');
let lastFocus = null, current = null;
function fill(kind, idx) {
  if (kind === 'p') {
    const p = D.projects[idx];
    $('#sKick').textContent = 'פרויקט'; $('#sTitle').textContent = p.name;
    $('#sList').textContent = p.items.map(x => x[1]).join(' · ');
    $('#sCount').textContent = `${pad(idx + 1)} / ${pad(D.projects.length)}`;
    sWorks.innerHTML = p.items.map((x, i) => i === p.outside && p.items.length > 1 ? '' : `<figure class="s-work"><span class="sw-img"><img src="${x[0]}" alt="${p.name} – ${x[1]}" width="${x[2]}" height="${x[3]}" loading="lazy" decoding="async"></span><figcaption><i>${pad(i + 1)}</i>${x[1]}</figcaption></figure>`).join('');
    requestAnimationFrame(layoutAll);
    const nx = (idx + 1) % D.projects.length;
    $('#sNextWrap').hidden = false; $('#sNext').textContent = D.projects[nx].name + ' ←'; $('#sNext').onclick = () => go('p', nx);
  } else {
    const s = D.services.find(x => x.id === idx);
    $('#sKick').textContent = 'שירות'; $('#sTitle').textContent = s.name; $('#sList').textContent = s.desc;
    $('#sCount').textContent = `${s.items.length} עבודות`;
    sWorks.innerHTML = s.items.map((d, i) => `<figure class="s-work"><span class="sw-img"><img src="${svcImg(s.id, i)}" alt="${s.name} – עבודה ${i + 1}" width="${d[0]}" height="${d[1]}" loading="lazy" decoding="async"></span><figcaption><i>${pad(i + 1)}</i></figcaption></figure>`).join('');
    requestAnimationFrame(layoutAll);
    const k = D.services.indexOf(s), nx = D.services[(k + 1) % D.services.length];
    $('#sNextWrap').hidden = false; $('#sNext').textContent = nx.name + ' ←'; $('#sNext').onclick = () => go('s', nx.id);
  }
}
function show(kind, idx) {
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
    <span class="svc-name">${s.name}</span><span class="svc-count">${s.items.length} עבודות</span>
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
    .then(r => { if (!r.ok) throw 0; form.reset(); try { window.gtag && gtag('event', 'generate_lead', { form: 'contact' }); } catch (e) {} fStatus.className = 'f-status ok'; fStatus.textContent = 'תודה! הפרטים התקבלו, ואחזור אלייך בהקדם.'; })
    .catch(() => { fStatus.className = 'f-status bad'; fStatus.textContent = /netlify\.app$/.test(location.hostname) ? 'השליחה לא הצליחה. אפשר לנסות שוב או להתקשר.' : 'כאן זו תצוגה מקדימה. הטופס שולח רק באתר החי ב‑Netlify.'; })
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
