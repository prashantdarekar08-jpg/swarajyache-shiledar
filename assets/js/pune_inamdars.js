/* स्वराज्याचे शिलेदार — Pune District Inami Villages & Inamdars Interactive Table */
(async function () {
  const { esc, toMarathiDigits } = window.SS;
  const chipsEl = document.getElementById('piTalukaChips');
  const selEl = document.getElementById('piTalukaSel');
  const searchEl = document.getElementById('piSearch');
  const resetBtn = document.getElementById('piReset');
  const countEl = document.getElementById('piCount');
  const tbody = document.getElementById('piTbody');

  let data;
  try {
    const res = await fetch('data/pune_inamdars.json?v=20261230v13', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="5" class="tc" style="padding:20px;">डेटा लोड करताना त्रुटी आली. कृपया वरून थेट PDF डाउनलोड करा.</td></tr>';
    return;
  }

  const talukas = data.talukas || [];
  const allRows = [];
  talukas.forEach(t => {
    (t.rows || []).forEach(r => allRows.push({ ...r, talukaKey: t.key, talukaLabel: t.label }));
  });

  document.getElementById('piTalukaCount').textContent = toMarathiDigits(talukas.length);
  document.getElementById('piEntryCount').textContent = toMarathiDigits(allRows.length);

  let selectedTaluka = '';

  talukas.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.key;
    opt.textContent = `${t.label} (${toMarathiDigits(t.count)})`;
    selEl.appendChild(opt);
  });

  function renderChips() {
    const chips = [`<button type="button" class="filter-chip ${selectedTaluka === '' ? 'active' : ''}" data-t="">सर्व तालुके <b>${toMarathiDigits(allRows.length)}</b></button>`]
      .concat(talukas.map(t => `<button type="button" class="filter-chip ${selectedTaluka === t.key ? 'active' : ''}" data-t="${esc(t.key)}">${esc(t.key)} <b>${toMarathiDigits(t.count)}</b></button>`));
    chipsEl.innerHTML = chips.join('');
    chipsEl.querySelectorAll('.filter-chip').forEach(b => {
      b.onclick = () => {
        selectedTaluka = b.dataset.t;
        selEl.value = selectedTaluka;
        renderChips();
        renderTable();
      };
    });
  }

  function renderTable() {
    const q = (searchEl.value || '').trim().toLowerCase();
    const list = allRows.filter(r => {
      if (selectedTaluka && r.talukaKey !== selectedTaluka) return false;
      if (q) {
        const hay = `${r.talukaLabel} ${r.talukaKey} ${r.village} ${r.inamdar} ${r.note || ''}`;
        if (!window.SS.matchesSearch(hay, q)) return false;
      }
      return true;
    });

    countEl.textContent = `दाखवलेल्या नोंदी: ${toMarathiDigits(list.length)} / ${toMarathiDigits(allRows.length)}`;
    tbody.innerHTML = list.length ? list.map(r => `
      <tr>
        <td class="tc mono"><strong>${esc(r.no)}</strong></td>
        <td><span class="src-chip">${esc(r.talukaKey)}</span></td>
        <td><strong>${esc(r.village)}</strong></td>
        <td>${esc(r.inamdar)}${r.note ? `<div style="font-size:11.5px;color:#8C2D19;margin-top:2px;font-weight:600;">※ ${esc(r.note)}</div>` : ''}</td>
        <td class="tc mono" style="white-space:nowrap;">पान ${toMarathiDigits(r.orig_page)}</td>
      </tr>`).join('') : `<tr><td colspan="5" class="tc" style="padding:20px;color:#674E3E;">या शोधाशी जुळणारी नोंद आढळली नाही.</td></tr>`;
  }

  selEl.addEventListener('change', () => { selectedTaluka = selEl.value; renderChips(); renderTable(); });
  searchEl.addEventListener('input', renderTable);
  resetBtn.addEventListener('click', () => { selectedTaluka = ''; selEl.value = ''; searchEl.value = ''; renderChips(); renderTable(); });

  renderChips();
  renderTable();
})();
