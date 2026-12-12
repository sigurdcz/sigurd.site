// Katalog projektů: filtr podle oboru v adrese (?obor=aplikace), tlačítko Zpět v prohlížeči filtr obnoví.
(function () {
  const P = window.SITE_PROJECTS;
  const filterEl = document.getElementById('filter');
  const results = document.getElementById('results');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  const clear = document.getElementById('clearFilter');
  const valid = (id) => P.domains.some((d) => d.id === id);
  const current = () => {
    const v = new URLSearchParams(location.search).get('obor');
    return v && valid(v) ? v : '';
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function pills(active) {
    const items = [{ id: '', name: 'Vše', rgb: '115,224,234' }].concat(P.domains);
    filterEl.innerHTML = items
      .map((d) => `<button type="button" class="sp-pill" data-obor="${d.id}" aria-pressed="${d.id === active}" style="--pill:${d.rgb}">${esc(d.name)}</button>`)
      .join('');
  }
  function card(p, active) {
    const dom = P.domain(p.domain);
    const names = p.domains.map((x) => P.domain(x).name).join(' · ');
    const inner =
      (p.image ? `<img src="/${esc(p.image)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">` : '') +
      `<strong>${esc(p.title)}</strong><span class="sp-sum">${esc(p.summary)}</span>` +
      `<span class="sp-meta"><span class="sp-chip">${esc(p.status)}</span><span class="sp-dom">${esc(names)}</span></span>`;
    return `<li class="sp-item${p.url ? ' is-link' : ''}" style="--c:${dom.rgb}">` +
      (p.url ? `<a href="${p.url}" data-project="${p.id}">${inner}</a>` : `<div class="sp-item-in">${inner}</div>`) + '</li>';
  }
  function render() {
    const active = current();
    pills(active);
    const items = active ? P.inDomain(active) : P.projects;
    results.innerHTML = items.map((p) => card(p, active)).join('');
    const name = active ? P.domain(active).name : 'všechny obory';
    count.textContent = items.length ? `${items.length} projektů · ${name}` : '';
    empty.hidden = items.length > 0;
    document.title = (active ? P.domain(active).name + ' — ' : '') + 'Všechny projekty — Sigurd | Portfolio';
  }
  function setFilter(id) {
    const url = '/projekty.html' + (id ? '?obor=' + id : '');
    history.pushState(null, '', url);
    render();
    const btn = filterEl.querySelector(`[data-obor="${id}"]`);
    if (btn) btn.focus();
  }
  filterEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-obor]');
    if (b) setFilter(b.dataset.obor);
  });
  clear.addEventListener('click', () => setFilter(''));
  results.addEventListener('click', (e) => {
    if (e.target.closest('a[data-project]')) {
      try { sessionStorage.setItem('spFrom', location.pathname + location.search); } catch (err) {}
    }
  });
  window.addEventListener('popstate', render);
  render();
})();
