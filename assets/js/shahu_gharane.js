/* स्वराज्याचे शिलेदार — Shared Shahu Daftar Gharane Detail Renderer */
(async function () {
  const root = document.getElementById('shahuArchiveRoot');
  if (!root) return;

  const { esc, toMarathiDigits } = window.SS;
  const slug = root.dataset.slug;
  const dataPath = root.dataset.json || `../data/gharanes/${slug}.json`;

  root.innerHTML = `<div class="card"><p class="lead" style="margin:0;">⏳ शाहू दप्तरातील सर्व नोंदी लोड होत आहेत...</p></div>`;

  let data;
  try {
    const res = await fetch(`${dataPath}?v=20261230v13`, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
  } catch (err) {
    root.innerHTML = `<div class="card"><div class="notice"><strong>सूचना:</strong> डेटा लोड करण्यासाठी कृपया <code>preview_website.command</code> द्वारे लोकल सर्व्हर सुरू करा (<code>http://localhost:8080</code>).</div></div>`;
    return;
  }

  const records = data.records || [];
  const counts = data.counts || {};
  const maxGrantCount = Math.max(1, ...Object.values(counts));
  const grantOrder = [
    'सरंजाम', 'महाल मोकासा', 'मोकासा', 'तिजाई', 'चौथाई', 'सरदेशमुखी',
    'इनाम गावे', 'इनाम', 'बाबती', 'वतन / देशमुखी', 'प्रमुख पदे व सन्मान'
  ];
  const orderedGrants = grantOrder.filter(k => counts[k]).concat(Object.keys(counts).filter(k => !grantOrder.includes(k)));

  const state = {
    q: '',
    grant: '',
    vol: '',
    sardar: '',
    village: '',
    page: 1,
    perPage: 50,
    showAllSardars: false,
    showAllVillages: false,
    sardarQ: '',
  };

  function grantBadgeCls(gt) {
    if (gt === 'सरंजाम') return 'b-red';
    if (gt === 'महाल मोकासा') return 'b-purple';
    if (gt === 'मोकासा') return 'b-blue';
    if (gt === 'इनाम गावे' || gt === 'इनाम') return 'b-green';
    if (gt === 'तिजाई' || gt === 'चौथाई' || gt === 'सरदेशमुखी') return 'b-amber';
    return 'b-gray';
  }

  const hasSection = !!root.dataset.embedded;
  const headingTitle = hasSection
    ? `📜 शाहू दप्तर (खंड १ व २) — ${data.name} संपूर्ण इनाम, सरंजाम व मोकासा अभिलेख`
    : `⚔️ संपूर्ण अभिलेख व इनाम / मोकासा माहिती`;

  root.innerHTML = `
    <section class="kpi-grid" aria-label="घराणे आकडेवारी">
      <div class="kpi gold"><div class="kpi-val">${toMarathiDigits(data.rank)}</div><div class="kpi-lbl">मुख्य क्रम</div><div class="kpi-sub">${esc(data.tier)}</div></div>
      <div class="kpi green"><div class="kpi-val">${toMarathiDigits(data.total_records)}</div><div class="kpi-lbl">एकूण सन्मान नोंदी</div><div class="kpi-sub">खंड १: ${toMarathiDigits(data.vol1_count)} • खंड २: ${toMarathiDigits(data.vol2_count)}</div></div>
      <div class="kpi bhagwa"><div class="kpi-val">${toMarathiDigits(data.unique_persons_count)}</div><div class="kpi-lbl">सरदार संख्या</div><div class="kpi-sub">चोरी/खून नोंदी वगळल्या</div></div>
      <div class="kpi purple"><div class="kpi-val">${toMarathiDigits(data.unique_villages_count)}</div><div class="kpi-lbl">उल्लेखित गावे</div><div class="kpi-sub">संपूर्ण दप्तर नोंदी</div></div>
      <div class="kpi"><div class="kpi-val" style="font-size:clamp(18px,2vw,24px);">${esc(data.year_range)}</div><div class="kpi-lbl">ऐतिहासिक कालखंड</div><div class="kpi-sub">शाहू दप्तर संदर्भ</div></div>
    </section>

    <section class="card royal-border">
      <h2 class="sec-title">🏆 मिळालेले इनाम, सरंजाम, तिजाई व मोकासा गोषवारा</h2>
      <p class="lead">कोणत्याही प्रकारावर क्लिक केल्यास खालील तक्त्यात केवळ त्याच प्रकारच्या नोंदी दिसतील.</p>
      <div class="grant-bars" id="sgGrantBars"></div>
    </section>

    ${data.all_persons && data.all_persons.length ? `
    <section class="card">
      <h2 class="sec-title">⚔️ या घराण्यातील सर्व सरदारांची नावे (${toMarathiDigits(data.unique_persons_count)})</h2>
      <p class="lead">कोणत्याही सरदाराच्या नावावर क्लिक केल्यास त्यांच्याशी संबंधित सर्व नोंदी खाली फिल्टर होतील.</p>
      <div class="controls" style="margin-bottom:6px;">
        <input class="ctrl-search" id="sgSardarSearch" type="search" placeholder="सरदाराचे नाव शोधा..." style="max-width:340px;">
        <button class="btn-sm" id="sgToggleSardars" type="button" style="display:none;"></button>
      </div>
      <div class="chip-cloud" id="sgSardarCloud"></div>
    </section>` : ''}

    ${data.all_villages && data.all_villages.length ? `
    <section class="card">
      <h2 class="sec-title">🗺️ उल्लेखित गावे (${toMarathiDigits(data.unique_villages_count)})</h2>
      <p class="lead">गावाच्या नावावर क्लिक केल्यास त्या गावाशी संबंधित नोंदी दिसतील.</p>
      <div class="chip-cloud" id="sgVillageCloud"></div>
      <div style="margin-top:10px;"><button class="btn-sm" id="sgToggleVillages" type="button" style="display:none;"></button></div>
    </section>` : ''}

    <section class="card royal-border" id="sgRecordsCard">
      <h2 class="sec-title">${esc(headingTitle)}</h2>
      <div class="notice">
        <strong>ऐतिहासिक पारदर्शकता टीप:</strong> हा डेटा <em>शाहू दप्तरांतील कागदपत्रांची वर्णनात्मक सूची (भाग १ व भाग २ — वि. गो. खोबरेकर)</em> च्या Archive.org मराठी OCR मधून संकलित केला आहे. चोरी, कत्तल, खून, लूट, फितूर, जप्ती इत्यादी सर्व नकारात्मक नोंदी या यादीतून पूर्णतः वगळलेल्या आहेत. अंतिम प्रसिद्धीपूर्वी प्रत्येक ओळीवरील <strong>Archive.org पान लिंक</strong> उघडून मूळ कागद क्रमांक व नावाची खात्री करावी.
      </div>
      <div class="controls">
        <input class="ctrl-search" id="sgSearch" type="search" placeholder="सरदार नाव, गाव, कागद क्र., वर्ष किंवा मूळ नोंदीतील शब्द शोधा...">
        <select class="ctrl-sel" id="sgGrantSel">
          <option value="">सर्व इनाम / सन्मान प्रकार</option>
          ${orderedGrants.map(g => `<option value="${esc(g)}">${esc(g)} (${toMarathiDigits(counts[g])})</option>`).join('')}
        </select>
        <select class="ctrl-sel" id="sgVolSel">
          <option value="">दोन्ही खंड (१ व २)</option>
          <option value="1">खंड १ — दप्तर १–३० (${toMarathiDigits(data.vol1_count)})</option>
          <option value="2">खंड २ — दप्तर ३१–५६ (${toMarathiDigits(data.vol2_count)})</option>
        </select>
        <button class="btn-sm" id="sgReset" type="button">सर्व रीसेट</button>
        <button class="btn-sm" id="sgCsvBtn" type="button">⬇ CSV डाउनलोड</button>
      </div>
      <div class="active-filters-row" id="sgActiveChips"></div>
      <div class="res-count" id="sgResCount"></div>
      <div class="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th class="tc">अ.क्र.</th>
              <th class="tc">खंड / दप्तर / पुडके</th>
              <th class="tc">कागद क्र.</th>
              <th class="tc">इ.स.</th>
              <th>सन्मान / इनाम प्रकार</th>
              <th>सरदार नाव(वे)</th>
              <th>गावे</th>
              <th>मूळ नोंद (OCR सारांश)</th>
              <th class="tc">मूळ स्कॅन</th>
            </tr>
          </thead>
          <tbody id="sgTbody"></tbody>
        </table>
      </div>
      <div class="pager" id="sgPager"></div>
    </section>

    <div class="prev-next-nav">
      ${data.prev ? `<a class="pn-card" href="${esc(data.prev.url)}"><small>← मागील घराणे (क्रम ${toMarathiDigits(data.prev.rank)})</small><strong>${esc(data.prev.name)}</strong></a>` : `<a class="pn-card" href="../index.html"><small>← मुख्य पृष्ठ</small><strong>सर्व सरदार घराण्यांची यादी</strong></a>`}
      ${data.next ? `<a class="pn-card next" href="${esc(data.next.url)}"><small>पुढील घराणे (क्रम ${toMarathiDigits(data.next.rank)}) →</small><strong>${esc(data.next.name)}</strong></a>` : `<a class="pn-card next" href="../index.html"><small>मुख्य पृष्ठ →</small><strong>सर्व सरदार घराण्यांची यादी</strong></a>`}
    </div>
  `;
  if (window.SS.animateKpis) window.SS.animateKpis(root);

  function renderGrantBars() {
    const box = document.getElementById('sgGrantBars');
    box.innerHTML = orderedGrants.map(gt => {
      const c = counts[gt];
      const pct = Math.max(6, Math.round((c / maxGrantCount) * 100));
      const active = state.grant === gt ? 'active' : '';
      return `<button type="button" class="g-bar-btn ${active}" data-grant="${esc(gt)}">
        <div class="g-bar-top"><span>${esc(gt)}</span><span>${toMarathiDigits(c)}</span></div>
        <div class="g-bar-track"><div class="g-bar-fill" style="width:${pct}%"></div></div>
      </button>`;
    }).join('');
    box.querySelectorAll('.g-bar-btn').forEach(btn => {
      btn.onclick = () => {
        const g = btn.dataset.grant;
        state.grant = state.grant === g ? '' : g;
        document.getElementById('sgGrantSel').value = state.grant;
        state.page = 1;
        updateAll();
        document.getElementById('sgRecordsCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
  }

  function renderSardars() {
    const cloud = document.getElementById('sgSardarCloud');
    const toggle = document.getElementById('sgToggleSardars');
    if (!cloud) return;
    const all = data.all_persons || [];
    const q = (state.sardarQ || '').trim().toLowerCase();
    const filtered = q ? all.filter(([n]) => window.SS.matchesSearch(n, q)) : all;
    const limit = state.showAllSardars || q ? filtered.length : 40;
    cloud.innerHTML = filtered.slice(0, limit).map(([n, c]) => `
      <button type="button" class="filter-chip ${state.sardar === n ? 'active' : ''}" data-sardar="${esc(n)}">
        ${esc(n)} <b>${toMarathiDigits(c)}</b>
      </button>`).join('') || '<span style="color:#674E3E;font-size:12.5px;">जुळणारे नाव आढळले नाही.</span>';
    cloud.querySelectorAll('.filter-chip').forEach(btn => {
      btn.onclick = () => {
        const s = btn.dataset.sardar;
        state.sardar = state.sardar === s ? '' : s;
        state.page = 1;
        updateAll();
        document.getElementById('sgRecordsCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    if (toggle) {
      if (!q && filtered.length > 40) {
        toggle.style.display = 'inline-flex';
        toggle.textContent = state.showAllSardars ? 'कमी दाखवा' : `सर्व ${toMarathiDigits(filtered.length)} सरदार पहा`;
      } else {
        toggle.style.display = 'none';
      }
    }
  }

  function renderVillages() {
    const cloud = document.getElementById('sgVillageCloud');
    const toggle = document.getElementById('sgToggleVillages');
    if (!cloud) return;
    const all = data.all_villages || [];
    const limit = state.showAllVillages ? all.length : 36;
    cloud.innerHTML = all.slice(0, limit).map(([v, c]) => `
      <button type="button" class="filter-chip ${state.village === v ? 'active' : ''}" data-vil="${esc(v)}">
        ${esc(v)} <b>${toMarathiDigits(c)}</b>
      </button>`).join('');
    cloud.querySelectorAll('.filter-chip').forEach(btn => {
      btn.onclick = () => {
        const v = btn.dataset.vil;
        state.village = state.village === v ? '' : v;
        state.page = 1;
        updateAll();
        document.getElementById('sgRecordsCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    if (toggle) {
      if (all.length > 36) {
        toggle.style.display = 'inline-flex';
        toggle.textContent = state.showAllVillages ? 'कमी दाखवा' : `सर्व ${toMarathiDigits(all.length)} गावे पहा`;
      } else {
        toggle.style.display = 'none';
      }
    }
  }

  function getFiltered() {
    const q = (state.q || '').trim().toLowerCase();
    return records.filter(r => {
      if (state.grant && r.g !== state.grant) return false;
      if (state.vol && String(r.v) !== state.vol) return false;
      if (state.sardar && !(r.p || '').includes(state.sardar) && !(r.t || '').includes(state.sardar.split(' ')[0])) return false;
      if (state.village && !(r.vi || '').includes(state.village) && !(r.t || '').includes(state.village)) return false;
      if (q) {
        const hay = `${r.p || ''} ${r.vi || ''} ${r.t || ''} ${r.dc || ''} ${r.y || ''} ${r.g || ''} दप्तर ${r.d} पुडके ${r.pu}`;
        if (!window.SS.matchesSearch(hay, q)) return false;
      }
      return true;
    });
  }

  function renderTable() {
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.perPage;
    const slice = filtered.slice(start, start + state.perPage);

    const chips = [];
    if (state.grant) chips.push(['इनाम प्रकार', state.grant, 'grant']);
    if (state.vol) chips.push(['खंड', `खंड ${state.vol}`, 'vol']);
    if (state.sardar) chips.push(['सरदार', state.sardar, 'sardar']);
    if (state.village) chips.push(['गाव', state.village, 'village']);
    document.getElementById('sgActiveChips').innerHTML = chips.map(([lbl, val, key]) =>
      `<button type="button" class="filter-chip active" data-clear="${key}">${esc(lbl)}: ${esc(val)} ✕</button>`
    ).join('');
    document.querySelectorAll('[data-clear]').forEach(b => {
      b.onclick = () => {
        state[b.dataset.clear] = '';
        if (b.dataset.clear === 'grant') document.getElementById('sgGrantSel').value = '';
        if (b.dataset.clear === 'vol') document.getElementById('sgVolSel').value = '';
        state.page = 1;
        updateAll();
      };
    });

    document.getElementById('sgResCount').textContent =
      `दाखवलेल्या नोंदी: ${toMarathiDigits(filtered.length)} / ${toMarathiDigits(records.length)} • पान ${toMarathiDigits(state.page)} / ${toMarathiDigits(totalPages)}`;

    document.getElementById('sgTbody').innerHTML = slice.length ? slice.map((r, i) => `
      <tr>
        <td class="tc mono">${toMarathiDigits(start + i + 1)}</td>
        <td class="tc"><span class="src-chip">खं.${toMarathiDigits(r.v)} • द.${toMarathiDigits(r.d)} • पु.${esc(r.pu)}</span></td>
        <td class="tc mono">${esc(r.dc || '-')}</td>
        <td class="tc mono">${esc(r.y || '-')}</td>
        <td><span class="badge ${grantBadgeCls(r.g)}">${esc(r.g)}</span></td>
        <td><strong>${esc(r.p || '-')}</strong></td>
        <td>${esc(r.vi || '-')}</td>
        <td class="rec-summary-cell">${esc(r.t || '')}</td>
        <td class="tc">${r.u && r.u.startsWith('https://archive.org/') ? `<a class="ext-link" href="${esc(r.u)}" target="_blank" rel="noopener">पान n${esc(r.lf)} ↗</a>` : '-'}</td>
      </tr>`).join('') : `<tr><td colspan="9" class="tc" style="padding:20px;color:#674E3E;">निवडलेल्या फिल्टरनुसार नोंद आढळली नाही.</td></tr>`;

    const pager = document.getElementById('sgPager');
    if (totalPages > 1) {
      pager.innerHTML = `
        <button class="btn-sm" id="pgFirst" ${state.page === 1 ? 'disabled' : ''}>« पहिले</button>
        <button class="btn-sm" id="pgPrev" ${state.page === 1 ? 'disabled' : ''}>‹ मागील</button>
        <span style="font-size:12.5px;font-weight:700;color:#5D1C21;">पान ${toMarathiDigits(state.page)} / ${toMarathiDigits(totalPages)}</span>
        <button class="btn-sm" id="pgNext" ${state.page === totalPages ? 'disabled' : ''}>पुढील ›</button>
        <button class="btn-sm" id="pgLast" ${state.page === totalPages ? 'disabled' : ''}>शेवटचे »</button>`;
      const go = (p) => { state.page = p; renderTable(); document.getElementById('sgRecordsCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      pager.querySelector('#pgFirst').onclick = () => go(1);
      pager.querySelector('#pgPrev').onclick = () => go(state.page - 1);
      pager.querySelector('#pgNext').onclick = () => go(state.page + 1);
      pager.querySelector('#pgLast').onclick = () => go(totalPages);
    } else {
      pager.innerHTML = '';
    }
  }

  function exportCsv() {
    const rows = getFiltered();
    const header = ['खंड', 'दप्तर', 'पुडके', 'कागद क्र.', 'इ.स.', 'प्रकार', 'सरदार नाव', 'गावे', 'मूळ नोंद', 'Archive.org लिंक'];
    const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const lines = [header.map(csvCell).join(',')];
    rows.forEach(r => lines.push([r.v, r.d, r.pu, r.dc, r.y, r.g, r.p, r.vi, r.t, r.u].map(csvCell).join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${data.slug}_shahu_daftar_records.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function updateAll() {
    renderGrantBars();
    renderSardars();
    renderVillages();
    renderTable();
  }

  document.getElementById('sgSearch').addEventListener('input', (e) => { state.q = e.target.value; state.page = 1; renderTable(); });
  document.getElementById('sgGrantSel').addEventListener('change', (e) => { state.grant = e.target.value; state.page = 1; updateAll(); });
  document.getElementById('sgVolSel').addEventListener('change', (e) => { state.vol = e.target.value; state.page = 1; renderTable(); });
  document.getElementById('sgReset').addEventListener('click', () => {
    state.q = ''; state.grant = ''; state.vol = ''; state.sardar = ''; state.village = ''; state.page = 1;
    document.getElementById('sgSearch').value = '';
    document.getElementById('sgGrantSel').value = '';
    document.getElementById('sgVolSel').value = '';
    updateAll();
  });
  document.getElementById('sgCsvBtn').addEventListener('click', exportCsv);
  const ssInput = document.getElementById('sgSardarSearch');
  if (ssInput) ssInput.addEventListener('input', (e) => { state.sardarQ = e.target.value; renderSardars(); });
  const tsBtn = document.getElementById('sgToggleSardars');
  if (tsBtn) tsBtn.onclick = () => { state.showAllSardars = !state.showAllSardars; renderSardars(); };
  const tvBtn = document.getElementById('sgToggleVillages');
  if (tvBtn) tvBtn.onclick = () => { state.showAllVillages = !state.showAllVillages; renderVillages(); };

  updateAll();
})();
