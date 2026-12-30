/* स्वराज्याचे शिलेदार — Equal, Unpinned 116-Gharane Home Directory */
(async function () {
  const { esc, toMarathiDigits } = window.SS;
  const tableWrap = document.getElementById('dirTableWrap');
  const tableBody = document.getElementById('dirTableBody');
  const grid = document.getElementById('gharanesGrid');
  const countEl = document.getElementById('gharanesCount');
  const searchEl = document.getElementById('searchAll');
  const tierSel = document.getElementById('filterTier');
  const grantSel = document.getElementById('filterGrant');
  const sortSel = document.getElementById('sortBy');
  const resetBtn = document.getElementById('resetHomeFilters');
  const btnTable = document.getElementById('btnViewTable');
  const btnCards = document.getElementById('btnViewCards');

  let viewMode = 'table';
  let gharanes = [];
  let bookStats = { total: 0, categories: 0 };

  try {
    const [gRes, bRes, sRes] = await Promise.all([
      fetch('data/gharanes_index.json?v=20261230v11', { cache: 'no-store' }),
      fetch('data/books_catalog.json?v=20261230v11', { cache: 'no-store' }).catch(() => null),
      fetch('data/sources_catalog.json?v=20261230v11', { cache: 'no-store' }).catch(() => null)
    ]);
    const gJson = await gRes.json();
    gharanes = gJson.gharanes || [];
    let bCount = 0, sCount = 0;
    if (bRes && bRes.ok) {
      const bJson = await bRes.json();
      bCount = (bJson.items || []).filter(x => String(x.url || '').startsWith('https://archive.org/')).length;
    }
    if (sRes && sRes.ok) {
      const sJson = await sRes.json();
      sCount = (sJson.items || []).filter(x => String(x.url || '').startsWith('https://archive.org/')).length;
    }
    bookStats = { total: bCount + sCount, bCount, sCount };
  } catch (err) {
    tableWrap.innerHTML = `<div class="notice"><strong>सूचना:</strong> डेटा लोड करण्यासाठी कृपया <code>preview_website.command</code> द्वारे लोकल सर्व्हर सुरू करा (<code>http://localhost:8080</code>).</div>`;
    return;
  }

  // Dynamic KPIs — completely neutral & universal across all gharanes
  const totalGh = gharanes.length;
  const totalRecords = gharanes.reduce((a, g) => a + (g.stats?.records || 0), 0);
  const totalSardars = gharanes.reduce((a, g) => a + (g.stats?.sardars || 0), 0);
  const totalMedia = gharanes.reduce((a, g) => a + (g.stats?.photos || 0), 0);
  const kpis = [
    { val: toMarathiDigits(totalGh), lbl: 'स्वतंत्र सरदार घराणी', sub: 'प्रत्येकाचे स्वतंत्र वेबपेज', cls: '' },
    { val: toMarathiDigits(totalRecords), lbl: 'सन्मान, इनाम व मोकासा नोंदी', sub: 'शाहू दप्तर (खंड १ व २) व मूळ दप्तर', cls: 'gold' },
    { val: toMarathiDigits(totalSardars) + '+', lbl: 'उल्लेखित सरदार नावे', sub: 'चोरी/कत्तल/खून नोंदी वगळल्या', cls: 'green' },
    { val: toMarathiDigits(bookStats.total), lbl: 'Archive.org संदर्भ व दप्तरे', sub: `फक्त ऑनलाइन (${toMarathiDigits(bookStats.sCount || 0)} दप्तरे • ${toMarathiDigits(bookStats.bCount || 0)} ग्रंथ)`, cls: 'bhagwa' },
    { val: '१६७०–१८९८', lbl: 'ऐतिहासिक कालखंड', sub: 'इतर दप्तरे अपडेट होणे बाकी', cls: 'purple' }
  ];
  const kpiWrap = document.getElementById('homeKpis');
  const currentVals = Array.from(kpiWrap.querySelectorAll('.kpi-val')).map(el => el.textContent.trim());
  const nextVals = kpis.map(k => k.val);
  const changed = currentVals.length !== nextVals.length || nextVals.some((v, i) => !kpiWrap.querySelectorAll('.kpi-val')[i]?.dataset.ssCounted && currentVals[i] !== v);
  if (changed && !kpiWrap.querySelector('.kpi-val[data-ss-counted]')) {
    kpiWrap.innerHTML = kpis.map(k => `
      <div class="kpi ${k.cls}">
        <div class="kpi-val">${esc(k.val)}</div>
        <div class="kpi-lbl">${esc(k.lbl)}</div>
        <div class="kpi-sub">${esc(k.sub)}</div>
      </div>`).join('');
    if (window.SS.animateKpis) window.SS.animateKpis(kpiWrap);
  }

  function tierBadge(g) {
    if (g.tier_code === 'tier1') return 'b-red';
    if (g.tier_code === 'tier2') return 'b-amber';
    if (g.tier_code === 'tier3') return 'b-blue';
    return 'b-gray';
  }

  function miniGrantsHtml(g) {
    const c = g.counts || {};
    const items = [];
    if (c['सरंजाम']) items.push(`<span class="mini-pill g-saranjam">सरंजाम: ${toMarathiDigits(c['सरंजाम'])}</span>`);
    if (c['महाल मोकासा']) items.push(`<span class="mini-pill g-mahal">म.मोकासा: ${toMarathiDigits(c['महाल मोकासा'])}</span>`);
    if (c['मोकासा']) items.push(`<span class="mini-pill g-mokasa">मोकासा: ${toMarathiDigits(c['मोकासा'])}</span>`);
    if (c['तिजाई']) items.push(`<span class="mini-pill g-chauthai">तिजाई: ${toMarathiDigits(c['तिजाई'])}</span>`);
    if (c['चौथाई']) items.push(`<span class="mini-pill g-chauthai">चौथाई: ${toMarathiDigits(c['चौथाई'])}</span>`);
    if (c['सरदेशमुखी']) items.push(`<span class="mini-pill g-chauthai">सरदेश.: ${toMarathiDigits(c['सरदेशमुखी'])}</span>`);
    if (c['इनाम गावे']) items.push(`<span class="mini-pill g-inam">इ.गावे: ${toMarathiDigits(c['इनाम गावे'])}</span>`);
    if (c['इनाम']) items.push(`<span class="mini-pill g-inam">इनाम: ${toMarathiDigits(c['इनाम'])}</span>`);
    if (c['वतन / देशमुखी']) items.push(`<span class="mini-pill">वतन: ${toMarathiDigits(c['वतन / देशमुखी'])}</span>`);
    if (!items.length && g.stats?.primary_docs) {
      items.push(`<span class="mini-pill g-inam">मूळ कागद: ${toMarathiDigits(g.stats.primary_docs)}</span>`);
    }
    return items.slice(0, 4).join('');
  }

  function getFiltered() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const tVal = tierSel.value;
    const grVal = grantSel.value;
    const sVal = sortSel.value;

    const list = gharanes.filter(g => {
      if (tVal && g.tier_code !== tVal) return false;
      if (grVal && !(g.counts && g.counts[grVal])) return false;
      if (q) {
        const hay = [
          g.name, `सरदार ${g.name}`, g.title, g.region, g.era, g.summary,
          (g.top_persons || []).join(' '),
          (g.villages || []).join(' '),
          (g.tags || []).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sVal === 'name') return a.name.localeCompare(b.name, 'mr');
      if (sVal === 'records') return (b.stats?.records || 0) - (a.stats?.records || 0);
      if (sVal === 'sardars') return (b.stats?.sardars || 0) - (a.stats?.sardars || 0);
      if (sVal === 'villages') return (b.stats?.villages || 0) - (a.stats?.villages || 0);
      // Pure natural sequence by weight desc (zero pinning!)
      return ((b.weight || 0) - (a.weight || 0)) || ((b.stats?.records || 0) - (a.stats?.records || 0));
    });
    return list;
  }

  function render() {
    const list = getFiltered();
    countEl.textContent = `दाखवलेली घराणी: ${toMarathiDigits(list.length)} / ${toMarathiDigits(gharanes.length)}`;

    if (viewMode === 'table') {
      tableWrap.style.display = 'block';
      grid.style.display = 'none';
      tableBody.innerHTML = list.length ? list.map(g => {
        const rankTxt = toMarathiDigits(g.rank);
        const sardarList = (g.top_persons || []).slice(0, 4).join(', ') || '-';
        const extBadge = g.external_url ? ` <a class="ss-chip-link" href="${esc(g.external_url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">साइट ↗</a>` : '';
        const photoBadge = g.stats?.photos ? ` <span class="mini-pill">${toMarathiDigits(g.stats.photos)} फोटो</span>` : '';
        return `<tr class="dir-clickable-row" data-href="${esc(g.page_url)}">
          <td class="tc mono"><strong>${rankTxt}</strong></td>
          <td><a class="dir-row-link" href="${esc(g.page_url)}">${esc(g.name)}</a>${photoBadge}${extBadge}</td>
          <td><span class="badge ${tierBadge(g)}">${esc(g.tier)}</span></td>
          <td class="dir-sardars">${esc(sardarList)}</td>
          <td class="tc mono"><strong>${toMarathiDigits(g.stats?.sardars || 0)}</strong></td>
          <td class="tc mono"><strong>${toMarathiDigits(g.stats?.records || 0)}</strong></td>
          <td><div class="dir-grants-mini">${miniGrantsHtml(g)}</div></td>
          <td class="tc mono">${toMarathiDigits(g.stats?.villages || 0)}</td>
          <td class="tc mono" style="white-space:nowrap;">${esc(g.era || '-')}</td>
          <td class="tc"><a class="ext-link" href="${esc(g.page_url)}">पहा →</a></td>
        </tr>`;
      }).join('') : `<tr><td colspan="10" class="tc" style="padding:20px;color:#654C3B;">या शोधाशी जुळणारे कोणतेही सरदार घराणे आढळले नाही.</td></tr>`;

      tableBody.querySelectorAll('.dir-clickable-row').forEach(tr => {
        tr.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          window.location.href = tr.dataset.href;
        });
      });
    } else {
      tableWrap.style.display = 'none';
      grid.style.display = 'grid';
      grid.innerHTML = list.length ? list.map(g => {
        const stats = [];
        if (g.stats?.records) stats.push(`${toMarathiDigits(g.stats.records)} नोंदी`);
        if (g.stats?.sardars) stats.push(`${toMarathiDigits(g.stats.sardars)} सरदार`);
        if (g.stats?.villages) stats.push(`${toMarathiDigits(g.stats.villages)} गावे`);
        if (g.stats?.photos) stats.push(`${toMarathiDigits(g.stats.photos)} फोटो`);
        const rankPin = `क्रम #${toMarathiDigits(g.rank)}`;
        const media = g.cover_image
          ? `<img src="${esc(g.cover_image)}" alt="${esc(g.name)}" loading="lazy">`
          : `<div class="g-placeholder"><div class="big">${esc(g.icon || '⚔️')}</div><strong>${esc(g.name)}</strong><small style="color:#F4D88A;margin-top:4px;">${esc(g.era || '')}</small></div>`;
        return `<article class="g-card ${g.tier_code === 'tier1' ? 'verified' : 'collecting'}">
          <div class="g-card-media">
            ${media}
            <span class="g-status-pin badge ${tierBadge(g)}">${esc(g.tier)}</span>
            <span class="g-region-pin">${rankPin}</span>
          </div>
          <div class="g-card-body">
            <h3><a href="${esc(g.page_url)}" style="text-decoration:none;color:inherit;">${esc(g.name)}</a></h3>
            <div class="g-meta">${esc((g.top_persons || []).slice(0, 3).join(', ') || g.title || '')}</div>
            <p class="g-desc">${esc(g.summary)}</p>
            <div class="g-stats">${stats.map(s => `<span class="g-stat-pill">${esc(s)}</span>`).join('')}</div>
            <div class="g-card-foot">
              <a class="btn-royal" href="${esc(g.page_url)}">संपूर्ण माहिती पहा →</a>
              ${g.external_url ? `<a class="btn-sm" href="${esc(g.external_url)}" target="_blank" rel="noopener">अधिकृत साइट ↗</a>` : ''}
            </div>
          </div>
        </article>`;
      }).join('') : `<div class="notice">या शोधाशी जुळणारे कोणतेही सरदार घराणे आढळले नाही.</div>`;
    }
  }

  btnTable.onclick = () => { viewMode = 'table'; btnTable.classList.add('active'); btnCards.classList.remove('active'); render(); };
  btnCards.onclick = () => { viewMode = 'cards'; btnCards.classList.add('active'); btnTable.classList.remove('active'); render(); };
  searchEl.addEventListener('input', render);
  tierSel.addEventListener('change', render);
  grantSel.addEventListener('change', render);
  sortSel.addEventListener('change', render);
  resetBtn.addEventListener('click', () => {
    searchEl.value = ''; tierSel.value = ''; grantSel.value = ''; sortSel.value = 'weight';
    render();
  });

  render();
})();
