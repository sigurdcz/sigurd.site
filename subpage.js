// Detail projektu: cesta zpět. Přišel-li návštěvník z katalogu, vrátí ho na stejný vyfiltrovaný seznam
// (history.back obnoví i pozici ve výpisu). Při přímém otevření vede zpět na primární obor.
(function () {
  const link = document.getElementById('backLink');
  const main = document.querySelector('[data-project]');
  if (!link || !main) return;
  let from = null;
  try { from = sessionStorage.getItem('spFrom'); } catch (e) {}
  const fromCatalog = from && from.indexOf('/projekty.html') === 0 && document.referrer && new URL(document.referrer).pathname === '/projekty.html';
  if (fromCatalog) {
    link.textContent = 'Zpět na výsledky';
    link.setAttribute('href', from);
    link.addEventListener('click', function (e) {
      if (history.length > 1) { e.preventDefault(); history.back(); }
    });
  }
})();
