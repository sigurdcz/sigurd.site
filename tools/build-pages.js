// Generuje statické stránky z jediné sady dat (projects-data.js): obor Aplikace, detaily projektů, katalog.
// Spuštění: node tools/build-pages.js   (z kořene webu)
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
global.window = global;
require(path.join(root, 'portfolio-data.js'));
require(path.join(root, 'media-map.js'));
const P = require(path.join(root, 'projects-data.js'));

const V = '15.4';
const SITE = 'https://sigurd.site';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const abs = (p) => (p ? '/' + p.replace(/^\//, '') : p);

const contactModal = `
<div class="contact-modal" id="contactModal" hidden>
  <div class="contact-shade" data-contact-close></div>
  <section class="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contactModalTitle" tabindex="-1">
    <button class="contact-close" type="button" aria-label="Zavřít kontaktní formulář" data-contact-close>×</button>
    <span class="contact-kicker">◉ NOVÉ SPOJENÍ / CONTACT</span>
    <h2 id="contactModalTitle">Bezplatná konzultace <em>nebo dotaz.</em></h2>
    <p>Popište mi svůj nápad, problém nebo otázku. Ozvu se vám osobně.</p>
    <div data-contact-form></div>
    <p class="contact-alt">Chcete více prostoru? <a href="/kontakt.html">Otevřít kontaktní stránku ↗︎</a></p>
  </section>
</div>`;

function shell({ title, description, canonical, rgb, body, ogImage, scripts = '' }) {
  return `<!doctype html>
<html lang="cs">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#050912">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${SITE}${canonical}">
  <meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE}${canonical}">
  <meta property="og:image" content="${SITE}${ogImage || '/assets/og-home.jpg'}">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="stylesheet" href="/contact.css?v=${V}">
  <link rel="stylesheet" href="/subpages.css?v=${V}">
</head>
<body style="--accent:${rgb || '115,224,234'}">
  <a class="skip-link" href="#obsah">Přejít na obsah</a>
  <header class="sp-header">
    <a class="sp-brand" href="/" aria-label="Sigurd, domů"><span class="sp-mark" aria-hidden="true"></span><span class="sp-name">SIGURD<i>.</i></span></a>
    <nav class="sp-actions" aria-label="Hlavní navigace">
      <a class="sp-link" href="/o-mne.html">O mně</a>
      <button class="sp-contact" type="button" data-contact-open>Kontakt</button>
    </nav>
  </header>
${body}
${contactModal}
  <script src="/contact.js?v=${V}" defer></script>
${scripts}
</body>
</html>
`;
}

const crumbs = (items) => `<nav class="sp-crumbs" aria-label="Cesta"><ol>${items
  .map((it, i) => (i === items.length - 1 ? `<li aria-current="page">${esc(it[0])}</li>` : `<li><a href="${it[1]}">${esc(it[0])}</a></li>`))
  .join('')}</ol></nav>`;

const statusChip = (s) => `<span class="sp-chip">${esc(s)}</span>`;

function writeFile(rel, content) {
  const f = path.join(root, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content, 'utf8');
  console.log('written', rel);
}

// ---------- OBOR: Aplikace ----------
function buildDomain(id, { lead, servicesUrl }) {
  const d = P.domain(id);
  const feat = P.featured(id);
  const total = P.inDomain(id).length;
  const cards = feat
    .map(
      (p) => `
      <li>
        <a class="sp-card" href="${p.url}" data-project-card>
          <span class="sp-card-img"><img src="${abs(p.image)}" alt="${esc(p.alt)}" width="1600" height="1000" loading="lazy" decoding="async"></span>
          <span class="sp-card-body">
            ${statusChip(p.status)}
            <strong class="sp-card-title">${esc(p.title)}</strong>
            <span class="sp-card-text">${esc(p.summary)}</span>
            <span class="sp-card-go" aria-hidden="true">Otevřít projekt →</span>
          </span>
        </a>
      </li>`
    )
    .join('');
  const body = `
  <main id="obsah" class="sp-main">
    ${crumbs([['Domů', '/'], [d.name]])}
    <h1 class="sp-h1">${esc(d.name)}</h1>
    <p class="sp-lead">${esc(lead)}</p>

    <section aria-labelledby="vybrane">
      <h2 id="vybrane" class="sp-h2">Vybrané projekty</h2>
      <ul class="sp-cards">${cards}</ul>
    </section>

    <div class="sp-cta">
      <a class="sp-btn sp-btn-primary" href="/projekty.html?obor=${id}">Všechny projekty v oboru (${total})</a>
      <button class="sp-btn" type="button" data-contact-open>Probrat vlastní nástroj</button>
    </div>
    <p class="sp-more"><a href="${servicesUrl}">Spolupráce, služby a kalkulačka úspory →</a></p>
  </main>`;
  return shell({
    title: `${d.name} — Sigurd | Portfolio`,
    description: lead,
    canonical: d.url,
    rgb: d.rgb,
    body,
    ogImage: `/assets/og-${id}.jpg`
  });
}

// ---------- DETAIL ----------
function list(items) {
  return `<ul class="sp-list">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
}
function buildDetail(p) {
  const d = P.domain(p.domain);
  const det = p.detail;
  const section = (h, inner) => (inner ? `<section class="sp-sec"><h2 class="sp-h2">${h}</h2>${inner}</section>` : '');
  const shots = (p.gallery || []).filter((g, i) => i > 0 || !p.image || true);
  const gallery = shots.length
    ? `<section class="sp-sec"><h2 class="sp-h2">Další ukázky</h2><div class="sp-gallery">${shots
        .map((g, i) => `<figure><img src="${abs(g)}" alt="${esc(p.title)}: ukázka ${i + 1}" loading="lazy" decoding="async"></figure>`)
        .join('')}</div></section>`
    : '';
  const alsoIn = p.domains.filter((x) => x !== p.domain).map((x) => P.domain(x).name);
  const body = `
  <main id="obsah" class="sp-main sp-detail" data-project="${p.id}" data-domain="${p.domain}" data-domain-name="${esc(d.name)}" data-domain-url="${d.url}">
    ${crumbs([['Domů', '/'], [d.name, d.url], [p.title]])}
    <div class="sp-titlerow"><h1 class="sp-h1">${esc(p.title)}</h1>${statusChip(p.status)}</div>
    <p class="sp-lead">${esc(det.lead || p.summary)}</p>
    ${alsoIn.length ? `<p class="sp-also">Patří také do oboru: ${alsoIn.map((n) => esc(n)).join(', ')}</p>` : ''}

    <figure class="sp-hero"><img src="${abs(p.image)}" alt="${esc(p.alt)}" width="1600" height="1000" decoding="async"></figure>

    ${section('Problém', det.problem ? `<p>${esc(det.problem)}</p>` : '')}
    ${section('Moje role', det.role ? list(det.role) : '')}
    ${section('Co funguje dnes', det.works ? list(det.works) : '')}
    ${section('Rozpracováno', det.inProgress ? list(det.inProgress) : '')}
    ${det.next ? `<p class="sp-next">${esc(det.next)}</p>` : ''}
    ${det.note ? `<p class="sp-note">${esc(det.note)}</p>` : ''}
    ${p.tech.length ? `<section class="sp-sec"><h2 class="sp-h2">Technologie</h2><ul class="sp-tags">${p.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
    ${gallery}

    <div class="sp-cta sp-cta-end">
      <a class="sp-btn sp-btn-primary" id="backLink" href="${d.url}">Zpět na ${esc(d.name)}</a>
      <button class="sp-btn" type="button" data-contact-open>Probrat vlastní nástroj</button>
    </div>
  </main>`;
  return shell({
    title: `${p.title} — ${d.name} | Sigurd`,
    description: det.lead || p.summary,
    canonical: p.url,
    rgb: d.rgb,
    body,
    ogImage: p.image ? abs(p.image) : null,
    scripts: `  <script src="/subpage.js?v=${V}" defer></script>`
  });
}

// ---------- KATALOG ----------
function buildCatalog() {
  const body = `
  <main id="obsah" class="sp-main">
    ${crumbs([['Domů', '/'], ['Všechny projekty']])}
    <h1 class="sp-h1">Všechny projekty</h1>
    <p class="sp-lead">Přehled realizací napříč obory. Vyberte obor a zúžíte výběr.</p>
    <div class="sp-filter" role="group" aria-label="Filtr podle oboru" id="filter"></div>
    <p class="sp-count" id="count" aria-live="polite"></p>
    <ul class="sp-grid" id="results"></ul>
    <div class="sp-empty" id="empty" hidden>
      <p>V tomto oboru zatím není žádný projekt.</p>
      <button class="sp-btn" type="button" id="clearFilter">Zrušit filtr</button>
    </div>
    <noscript><p>Pro filtrování je potřeba JavaScript. Obory: ${P.domains.map((d) => `<a href="${d.url}">${d.name}</a>`).join(', ')}.</p></noscript>
  </main>`;
  return shell({
    title: 'Všechny projekty — Sigurd | Portfolio',
    description: 'Katalog realizací Sigurda Gnezdilova s filtrem podle oboru: Backend, Web, Aplikace, GameDev a AI.',
    canonical: '/projekty.html',
    body,
    scripts: `  <script src="/portfolio-data.js?v=${V}"></script>
  <script src="/media-map.js?v=${V}"></script>
  <script src="/projects-data.js?v=${V}"></script>
  <script src="/catalog.js?v=${V}" defer></script>`
  });
}

const APLIKACE_LEAD = 'Stavím malé nástroje na míru i větší aplikace, které zjednodušují konkrétní práci. Níže jsou dvě realizace, na kterých je to vidět nejlépe.';

writeFile('aplikace.html', buildDomain('aplikace', { lead: APLIKACE_LEAD, servicesUrl: '/aplikace-sluzby.html' }));
P.projects.filter((p) => p.detail).forEach((p) => writeFile(`projekt/${p.id}.html`, buildDetail(p)));
writeFile('projekty.html', buildCatalog());
