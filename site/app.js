(() => {
  const q = document.getElementById('q');
  const cards = [...document.querySelectorAll('.card')];
  const groups = [...document.querySelectorAll('.grp')];
  const secs = [...document.querySelectorAll('.sec')];
  const chipBox = document.getElementById('chips');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  let active = 'All';

  const names = ['All', 'Official', ...secs.map(s => s.dataset.s)];
  chipBox.innerHTML = names.map(s => `<button type="button" class="chip${s === active ? ' on' : ''}" data-s="${s}">${s}</button>`).join('');
  const setChip = s => { active = s; chipBox.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.s === s)); };

  const apply = () => {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    cards.forEach(c => {
      const inChip = active === 'All' || c.dataset.s === active || (active === 'Official' && c.querySelector('.off'));
      const ok = inChip && words.every(w => c.dataset.t.includes(w));
      c.hidden = !ok;
      if (ok) n++;
    });
    groups.forEach(g => { g.hidden = !g.querySelector('.card:not([hidden])'); });
    secs.forEach(s => { s.hidden = !s.querySelector('.card:not([hidden])'); });
    count.textContent = `${n} of ${cards.length} entries`;
    empty.hidden = n > 0;
  };

  chipBox.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    setChip(b.dataset.s);
    apply();
  });
  q.addEventListener('input', apply);
  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape') { q.value = ''; apply(); q.blur(); }
  });
  const fromQuery = decodeURIComponent(location.search.match(/[?&]q=([^&]+)/)?.[1] || '');
  if (fromQuery) q.value = fromQuery;
  apply();

  document.querySelectorAll('.stat b').forEach(b => {
    const n = +b.dataset.n, t0 = performance.now();
    const f = t => {
      const p = Math.min((t - t0) / 900, 1);
      b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
})();
