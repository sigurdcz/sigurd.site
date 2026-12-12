/**
 * Jediná sada projektových dat pro obory, katalog a detaily.
 * Základ (název, popis, stav, technologie) se bere z portfolio-data.js (NEURAL_CONTENT),
 * snímky z media-map.js (NEURAL_MEDIA). Tady jsou jen věci navíc: sloučení duplicit mezi obory,
 * výběr hlavních projektů a texty detailu. Funguje v prohlížeči i v Node (build-pages.js).
 */
(function (root) {
  const C = root.NEURAL_CONTENT;
  const M = root.NEURAL_MEDIA || {};

  const DOMAINS = [
    { id: 'backend',  name: 'Backend',  url: '/backend.html',  rgb: '89,227,229' },
    { id: 'web',      name: 'Web',      url: '/web.html',      rgb: '123,160,255' },
    { id: 'aplikace', name: 'Aplikace', url: '/aplikace.html', rgb: '185,145,255' },
    { id: 'gamedev',  name: 'GameDev',  url: '/gamedev.html',  rgb: '255,175,126' },
    { id: 'ai',       name: 'AI',       url: '/ai.html',       rgb: '232,142,204' }
  ];

  // Stejný projekt zapsaný ve dvou oborech = jeden projekt s více obory (kanonické je první ID).
  const ALIAS = { cedai: 'ced', aieditor: 'seoeditor', aischeduler: 'scheduler', aieleven: 'eleven', aivideo: 'videouse' };

  /**
   * Doplňky. Pole bez hodnoty se na stránce nezobrazí (žádné vymyšlené texty).
   * featured = pořadí mezi vybranými projekty oboru (domain -> pořadí).
   */
  const META = {
    ced: {
      summary: 'Vlastní hlasový asistent: od nahrávky přes přepis k poznámkám ze schůzky.',
      featured: { aplikace: 1 },
      alt: 'Čed: přehled znalostní báze s počty zpracovaných schůzek, témat, nápadů a projektů',
      detail: {
        lead: 'Arduino s mikrofonem posílá hlas na můj server, kde se přepíše a zpracuje do schůzek, témat, nápadů a úkolů.',
        problem: 'Nahrávky ze schůzek a rozhovorů se špatně zpětně hledají a zpracovávají. Čed je mění na přepisy a strukturované poznámky, které jdou prohledávat a propojovat.',
        role: [
          'Hardware: Arduino s mikrofonem a vlastním firmwarem.',
          'Přenos hlasových dat po HTTP na vlastní server.',
          'Serverová část: přepis řeči a navazující AI zpracování.',
          'Rozhraní znalostní báze (schůzky, témata, nápady, projekty, kontakty, kalendář, úkoly).'
        ],
        works: [
          'Provozní dashboard (verze 2.34.3) zobrazuje zpracovaná data: 23 schůzek, 393 témat, 145 nápadů, 14 projektů (stav k 11. 10. 2026, podle snímku).',
          'Zpracování záznamů do témat, nápadů a úkolů včetně propojení s e-maily, SMS a kalendářem.'
        ],
        inProgress: [
          'Diarizace (rozlišení mluvčích) a souvislosti mezi tématy.',
          'Dlouhodobá znalostní paměť a další AI komponenty jsou v různých fázích vývoje.'
        ],
        next: 'Další krok: doladit rozpoznání mluvčích a propojení témat napříč schůzkami.'
      }
    },
    eleven: {
      summary: 'Studio pro tvorbu zvuků, hlasů a hudby pro hry: od generování po knihovnu hotových assetů.',
      featured: { aplikace: 2 },
      alt: 'ElevenLabs Laboratory (Game Audio Studio): přehled analytiky generování zvuků a hlasů',
      detail: {
        lead: 'Nadstavba nad ElevenLabs pro experimenty se zvuky, řečí, dabingem a hudbou.',
        works: [
          'Nástroje pro hlas (Dialogue Studio, Characters & Voices, Bark Generator), zvuk (Sound Effects Lab, Music Studio, Clip Trimmer) a produkci (Batch Generator, Asset Library, Presets, Queue).',
          'Analytika projektu Dark Master podle snímku: 587 assetů, 760 generování, úspěšnost 99 %.'
        ],
        note: 'V rozhraní se aplikace jmenuje Game Audio Studio.'
      }
    },
    localvoiceai: { alt: 'LocalVoiceAI Worker: pracovní dashboard' }
  };

  const seen = {};
  const list = [];
  DOMAINS.forEach((d) => {
    const section = C.sections[d.id];
    (section.projects || []).forEach((p) => {
      const id = ALIAS[p.id] || p.id;
      if (seen[id]) {
        if (!seen[id].domains.includes(d.id)) seen[id].domains.push(d.id);
        return;
      }
      const meta = META[id] || {};
      const media = M[id] || M[p.id] || null;
      const detail = meta.detail || null;
      const item = {
        id,
        title: p.title,
        summary: meta.summary || p.description,
        description: p.description,
        status: p.status,
        category: p.category,
        tech: p.tech || [],
        domain: d.id,            // primární obor
        domains: [d.id],         // všechny obory
        image: media ? media.cover : null,
        gallery: media ? media.gallery : [],
        alt: meta.alt || (media ? p.title + ': snímek aplikace' : ''),
        featured: meta.featured || {},
        detail,
        url: detail ? '/projekt/' + id + '.html' : null
      };
      seen[id] = item;
      list.push(item);
    });
  });

  const api = {
    domains: DOMAINS,
    projects: list,
    byId: seen,
    domain: (id) => DOMAINS.find((d) => d.id === id),
    inDomain: (id) => list.filter((p) => p.domains.includes(id)),
    featured: (id) => list.filter((p) => p.featured[id]).sort((a, b) => a.featured[id] - b.featured[id])
  };
  root.SITE_PROJECTS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
