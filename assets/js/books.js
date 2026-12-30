/* स्वराज्याचे शिलेदार — Pure Online Archive.org Catalog Renderer (ZERO local PC files!) */
(async function () {
  const { esc, toMarathiDigits } = window.SS;
  const tbody = document.getElementById('tbodyCatalog');
  const countEl = document.getElementById('catalogCount');
  const searchEl = document.getElementById('searchCatalog');
  const catSel = document.getElementById('filterCategory');
  const pagerEl = document.getElementById('catalogPager');
  const dataUrl = document.body.dataset.catalog;

  const PAGE_SIZE = 40;
  let page = 1;
  let allItems = [];
  let filtered = [];

  try {
    const res = await fetch(`${dataUrl}?v=20261230v14`, { cache: 'no-store' });
    const json = await res.json();
    // Enforce strict https://archive.org/ guard!
    allItems = (json.items || []).filter(it => String(it.url || '').startsWith('https://archive.org/'));
    const totalEl = document.getElementById('catalogTotal');
    const catsEl = document.getElementById('catalogCats');
    if (totalEl) totalEl.textContent = toMarathiDigits(allItems.length);
    if (catsEl) catsEl.textContent = toMarathiDigits((json.categories || []).length);

    (json.categories || []).forEach(c => {
      catSel.insertAdjacentHTML('beforeend', `<option value="${esc(c.key)}">${esc(c.label)} (${toMarathiDigits(c.count)})</option>`);
    });
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" class="tc" style="padding:20px;">कॅटलॉग लोड करण्यासाठी कृपया <code>preview_website.command</code> द्वारे लोकल सर्व्हर सुरू करा.</td></tr>`;
    return;
  }

  function applyFilter(resetPage = true) {
    if (resetPage) page = 1;
    const q = (searchEl.value || '').trim().toLowerCase();
    const cVal = catSel.value;
    filtered = allItems.filter(it => {
      if (cVal && it.category_key !== cVal) return false;
      if (q && !window.SS.matchesSearch(it.name + ' ' + it.category_label + ' ' + it.identifier, q)) return false;
      return true;
    });
    renderPage();
  }

  function renderPage() {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > totalPages) page = totalPages;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    countEl.textContent = `दाखवलेले ऑनलाइन संदर्भ: ${toMarathiDigits(filtered.length)} / ${toMarathiDigits(allItems.length)}`;

    tbody.innerHTML = slice.length ? slice.map((it, idx) => `
      <tr>
        <td class="tc mono">${toMarathiDigits(start + idx + 1)}</td>
        <td><strong>${esc(it.name)}</strong><div style="font-size:11.2px;color:#674E3E;margin-top:2px;"><code>archive.org/details/${esc(it.identifier)}</code></div></td>
        <td><span class="src-chip">${esc(it.category_label)}</span></td>
        <td class="tc"><a class="ext-link" href="${esc(it.url)}" target="_blank" rel="noopener">Archive.org उघडा ↗</a></td>
      </tr>`).join('') : `<tr><td colspan="4" class="tc" style="padding:24px;color:#674E3E;">या शोधाशी जुळणारा कोणताही ऑनलाइन संदर्भ आढळला नाही.</td></tr>`;

    if (pagerEl) {
      pagerEl.innerHTML = totalPages > 1 ? `
        <button class="btn-sm" ${page <= 1 ? 'disabled' : ''} data-p="${page - 1}">← मागील पान</button>
        <span style="font-size:12.5px;font-weight:700;">पान ${toMarathiDigits(page)} / ${toMarathiDigits(totalPages)}</span>
        <button class="btn-sm" ${page >= totalPages ? 'disabled' : ''} data-p="${page + 1}">पुढील पान →</button>` : '';
      pagerEl.querySelectorAll('button[data-p]').forEach(b => b.addEventListener('click', () => {
        page = Number(b.dataset.p);
        renderPage();
        window.scrollTo({ top: 180, behavior: 'smooth' });
      }));
    }
  }

  searchEl.addEventListener('input', () => applyFilter(true));
  catSel.addEventListener('change', () => applyFilter(true));
  document.getElementById('resetCatalog').addEventListener('click', () => {
    searchEl.value = '';
    catSel.value = '';
    applyFilter(true);
  });

  applyFilter(true);
})();
