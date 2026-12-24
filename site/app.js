(() => {
  const D = document, W = window;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover)').matches;
  const ME = D.currentScript && D.currentScript.src;
  const $ = s => D.getElementById(s);

  const reveal = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  D.querySelectorAll('.grp,.ch-head,.b-col,.sec-head,.counts-in,.q-in,.t-wrap,.more,.add,.a-sec h2').forEach(el => reveal.observe(el));

  if (!still && hover) {
    D.querySelectorAll('.card').forEach(c => { const g = D.createElement('span'); g.className = 'glow'; g.setAttribute('aria-hidden', 'true'); c.prepend(g); });
    let raf = 0, cur = null, ev = null;
    const tilt = () => {
      raf = 0;
      if (!cur || !ev) return;
      const r = cur.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      cur.style.setProperty('--mx', `${x * 100}%`);
      cur.style.setProperty('--my', `${y * 100}%`);
      cur.style.setProperty('--ry', `${(x - .5) * 5}deg`);
      cur.style.setProperty('--rx', `${(.5 - y) * 5}deg`);
    };
    const leave = c => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
    D.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card');
      if (c !== cur) { if (cur) leave(cur); cur = c; }
      ev = e;
      if (cur && !raf) raf = requestAnimationFrame(tilt);
    }, { passive: true });
  }

  const about = D.querySelector('[data-words]');
  if (about) {
    const ws = [...about.querySelectorAll('.w')];
    ws.forEach((w, i) => w.style.setProperty('--k', i));
    about.style.setProperty('--n', ws.length);
    if (still) about.style.setProperty('--p', 1);
    else {
      let q = 0;
      const upd = () => {
        q = 0;
        const r = about.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * .92 - r.top) / (innerHeight * .55 + r.height * .5)));
        about.style.setProperty('--p', p.toFixed(3));
      };
      addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(upd); }, { passive: true });
      upd();
    }
  }

  const q = $('q');
  const cards = [...D.querySelectorAll('.card')];
  const chapters = [...D.querySelectorAll('.chapter')];
  for (const c of cards) {
    const n = c.querySelector('.n'), g = c.closest('.grp'), h = g && g.querySelector('h3'), ch = c.closest('.chapter');
    const off = !!n.querySelector('.pill');
    const name = [...n.childNodes].filter(x => !(x.classList && x.classList.contains('pill'))).map(x => x.textContent).join('').trim();
    c.dataset.s = ch ? ch.dataset.s : '';
    c.dataset.t = [name, c.querySelector('.d').textContent, c.getAttribute('href'), h ? h.textContent : '', c.dataset.s, off ? 'official' : ''].join(' ').toLowerCase();
    c.dataset.n = name;
  }
  const sceneOf = {};
  chapters.forEach(ch => { const o = ch.querySelector('[data-scene]'); sceneOf[ch.dataset.s] = o ? o.dataset.scene : ''; });
  let apply = () => {};

  if (q) {
    const chips = $('chips'), count = $('count'), empty = $('empty'), bar = $('bar');
    const groups = [...D.querySelectorAll('.grp')];
    const total = cards.length;
    const mark = $('list');
    const barTop = () => mark.getBoundingClientRect().top + scrollY;
    let active = 'All';
    const pill = D.createElement('span');
    pill.className = 'pill-bg';
    chips.prepend(pill);
    const movePill = () => {
      const on = chips.querySelector('.chip.on');
      if (!on) return;
      pill.style.width = on.offsetWidth + 'px';
      pill.style.transform = `translateX(${on.offsetLeft}px)`;
    };
    const setChip = c => {
      active = c;
      chips.querySelectorAll('.chip').forEach(b => { const on = b.dataset.c === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      movePill();
      const on = chips.querySelector('.chip.on');
      if (on && chips.scrollWidth > chips.clientWidth) chips.scrollTo({ left: on.offsetLeft - chips.clientWidth / 2 + on.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
    };
    const near = r => r.bottom > -300 && r.top < innerHeight + 300;
    apply = (o = {}) => {
      const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const animate = !still && o.animate !== false;
      const y0 = scrollY, first = new Map();
      const seen = new Set(animate ? chapters.filter(ch => !ch.hidden && near(ch.getBoundingClientRect())) : []);
      if (animate) for (const c of cards) if (!c.hidden && seen.has(c.closest('.chapter'))) { const r = c.getBoundingClientRect(); if (near(r)) first.set(c, r); }
      let n = 0;
      for (const c of cards) {
        const inChip = active === 'All' || c.dataset.s === active || (active === 'Official' && c.querySelector('.pill'));
        const ok = inChip && words.every(w => c.dataset.t.includes(w));
        c.hidden = !ok;
        if (ok) n++;
      }
      groups.forEach(g => { g.hidden = !g.querySelector('.card:not([hidden])'); });
      chapters.forEach(ch => { ch.hidden = !ch.querySelector('.card:not([hidden])'); });
      count.textContent = n === total ? `${total} entries` : `${n} of ${total} entries`;
      empty.hidden = n > 0;
      if (o.scroll) { const top = barTop(); if (scrollY > top + 2) W.scrollTo(0, top); }
      groups.forEach(g => { if (g.classList.contains('in')) g.classList.add('done'); });
      if (!animate) return;
      const dy0 = scrollY - y0;
      const now = new Set(chapters.filter(ch => !ch.hidden && near(ch.getBoundingClientRect())));
      let k = 0;
      for (const c of cards) {
        if (c.hidden || !now.has(c.closest('.chapter'))) continue;
        const r = c.getBoundingClientRect();
        if (!near(r)) continue;
        const g = c.closest('.grp');
        if (g) g.classList.add('in', 'done');
        const ch = c.closest('.chapter');
        const head = ch && ch.querySelector('.ch-head');
        if (head && !head.classList.contains('in')) head.classList.add('in', 'done');
        const f = first.get(c);
        if (f) {
          const dx = f.left - r.left, dy = f.top - r.top - dy0;
          if (Math.abs(dx) + Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } else {
          c.animate([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: Math.min(k++, 6) * 10, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        }
      }
    };
    q.addEventListener('input', () => apply());
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b || b.dataset.c === active) return;
      setChip(b.dataset.c);
      apply({ scroll: true });
    });
    $('reset').addEventListener('click', () => { q.value = ''; setChip('All'); apply({ scroll: true }); });
    addEventListener('keydown', e => {
      const t = D.activeElement;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); q.focus({ preventScroll: true }); W.scrollTo({ top: barTop(), behavior: still ? 'auto' : 'smooth' }); }
      if (e.key === 'Escape' && t === q) { q.value = ''; apply(); q.blur(); }
    });
    D.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
      if (a.closest('.finder')) return;
      if (active !== 'All' || q.value) { q.value = ''; setChip('All'); apply({ animate: false }); }
    }));
    let sq = 0;
    const stick = () => { sq = 0; bar.classList.toggle('stuck', bar.getBoundingClientRect().top <= 0.5 && mark.getBoundingClientRect().top < 0); };
    addEventListener('scroll', () => { if (!sq) sq = requestAnimationFrame(stick); }, { passive: true });
    stick();
    addEventListener('resize', movePill);
    movePill();
    if (D.fonts) D.fonts.ready.then(movePill);
    const fromQuery = new URLSearchParams(location.search).get('q');
    if (fromQuery) { q.value = fromQuery; apply({ animate: false }); }
    W.AAM_FIND = v => { q.value = v; setChip('All'); apply({ animate: false }); W.scrollTo({ top: barTop(), behavior: still ? 'auto' : 'smooth' }); };
  }

  const hq = $('hq');
  if (hq) {
    const hits = $('hits'), hcount = $('hcount'), panel = D.querySelector('.panel'), finder = $('finder'), hero = D.querySelector('.hero');
    const data = cards.map(c => ({ t: c.dataset.t, name: c.dataset.n, low: c.dataset.n.toLowerCase(), url: c.getAttribute('href'), off: !!c.querySelector('.n .pill'), host: c.querySelector('.h').textContent, k: sceneOf[c.dataset.s] || '' }));
    const rank = v => {
      const ws = v.trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (!ws.length) return [];
      const out = [];
      data.forEach((d, i) => { if (ws.every(w => d.t.includes(w))) out.push([ws.every(w => d.low.includes(w)) ? 0 : 1, i, d]); });
      return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    };
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const rows = new Map([...hits.children].map(li => [li.querySelector('a').getAttribute('href'), li]));
    const show = v => {
      const list = rank(v), top = list.slice(0, 4);
      const before = new Map();
      if (!still) rows.forEach((li, u) => before.set(u, li.getBoundingClientRect().top));
      const keep = new Set(top.map(d => d.url));
      rows.forEach((li, u) => { if (!keep.has(u)) { li.remove(); rows.delete(u); } });
      top.forEach((d, i) => {
        let li = rows.get(d.url);
        if (!li) {
          li = D.createElement('li');
          li.innerHTML = `<a class="hit" href="${esc(d.url)}" data-k="${d.k}"><span class="dot" aria-hidden="true"></span><span class="hit-n">${esc(d.name)}</span>${d.off ? '<span class="pill">official</span>' : ''}<span class="hit-h">${esc(d.host)}</span></a>`;
          rows.set(d.url, li);
        }
        if (hits.children[i] !== li) hits.insertBefore(li, hits.children[i] || null);
      });
      place();
      hcount.textContent = v.trim() ? `${list.length} of ${data.length} entries` : `${data.length} entries`;
      if (!still) {
        let k = 0;
        top.forEach(d => {
          const li = rows.get(d.url), r = li.getBoundingClientRect(), b = before.get(d.url);
          if (b === undefined) li.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: k++ * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
          else if (Math.abs(b - r.top) > 1) li.animate([{ transform: `translateY(${b - r.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
        });
      }
      return list;
    };
    const caret = D.querySelector('.caret'), meas = D.createElement('canvas').getContext('2d');
    const place = () => {
      const cs = getComputedStyle(hq);
      meas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      meas.letterSpacing = cs.letterSpacing;
      caret.style.setProperty('--cx', `${hq.offsetLeft + meas.measureText(hq.value).width + 2}px`);
    };
    const keyFor = v => { const l = rank(v); return l.length ? l[0].k || 'model' : null; };
    W.AAM_HERO = { key: keyFor(hq.value) || 'model', build: 1 };
    place();
    if (D.fonts) D.fonts.ready.then(place);
    const WORDS = ['figma', 'godot', 'blender'];
    let auto = !still, wi = 0, timer = 0, visible = true;
    const wait = ms => new Promise(r => { timer = setTimeout(r, ms); });
    const until = async () => { while (auto && (!visible || D.hidden)) await wait(400); };
    const run = async () => {
      await wait(2600);
      while (auto) {
        await until();
        const target = WORDS[wi++ % WORDS.length];
        let v = hq.value;
        const k0 = W.AAM_HERO.key, L0 = Math.max(1, v.length);
        while (auto && v.length) {
          v = v.slice(0, -1);
          hq.value = v;
          W.AAM_HERO = { key: k0, build: v.length / L0 };
          show(v);
          await wait(42);
        }
        if (!auto) return;
        W.AAM_HERO = { key: k0, build: 0 };
        await wait(380);
        const key = keyFor(target) || 'model';
        for (let i = 1; auto && i <= target.length; i++) {
          hq.value = target.slice(0, i);
          W.AAM_HERO = { key, build: i / target.length };
          show(hq.value);
          await wait(85 + Math.random() * 70);
        }
        await wait(2900);
      }
    };
    const stop = () => { if (!auto) return; auto = false; clearTimeout(timer); finder.classList.add('manual'); };
    ['pointerdown', 'focus', 'keydown'].forEach(ev => hq.addEventListener(ev, stop));
    hq.addEventListener('focus', () => hq.select());
    hq.addEventListener('input', () => {
      stop();
      const list = show(hq.value);
      W.AAM_HERO = { key: list.length ? list[0].k || 'model' : W.AAM_HERO.key, build: list.length ? 1 : .15 };
    });
    const all = e => { if (e) e.preventDefault(); if (W.AAM_FIND) W.AAM_FIND(hq.value); };
    hq.addEventListener('keydown', e => { if (e.key === 'Enter') all(e); if (e.key === 'Escape') { hq.value = ''; show(''); } });
    $('hall').addEventListener('click', all);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
    if (auto) run();
    if (!still && hover) {
      let raf = 0, ex = .5, ey = .5;
      const set = () => {
        raf = 0;
        panel.style.setProperty('--ty', `${-13 + (ex - .5) * 7}deg`);
        panel.style.setProperty('--tx', `${5 - (ey - .5) * 6}deg`);
      };
      hero.addEventListener('pointermove', e => { ex = e.clientX / innerWidth; ey = e.clientY / innerHeight; if (!raf) raf = requestAnimationFrame(set); }, { passive: true });
    }
  }

  const listing = D.querySelector('.listing');
  if (listing) D.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const t = id && D.getElementById(id);
    if (!t || !(listing.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) || listing.contains(t)) return;
    e.preventDefault();
    const h = D.documentElement;
    h.classList.remove('sm');
    t.scrollIntoView();
    history.pushState(null, '', '#' + id);
    requestAnimationFrame(() => { t.scrollIntoView(); if (!still) h.classList.add('sm'); });
  });

  if (!still) { const sm = () => setTimeout(() => D.documentElement.classList.add('sm'), 400); if (D.readyState === 'complete') sm(); else addEventListener('load', sm, { once: true }); }

  if (!still && W.WebGL2RenderingContext && D.querySelector('[data-scene]') && ME) {
    const load = () => { const s = D.createElement('script'); s.src = ME.replace(/app\.js(\?.*)?$/, 'gl.js'); s.async = true; D.body.appendChild(s); };
    const idle = () => (W.requestIdleCallback ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 200));
    const later = () => requestAnimationFrame(() => setTimeout(idle, 250));
    if (D.readyState === 'complete') later();
    else addEventListener('load', later, { once: true });
  }
})();
