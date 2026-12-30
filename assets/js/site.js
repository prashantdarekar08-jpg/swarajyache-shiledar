/* स्वराज्याचे शिलेदार — Shared Utilities, Mobile Nav & Image Lightbox */
(function () {
  window.SS = {
    toMarathiDigits(n) {
      return String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
    },
    esc(s) {
      return String(s ?? '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[m]));
    },
    statusBadgeClass(status) {
      if (status === 'verified') return 'b-green';
      if (status === 'collecting') return 'b-amber';
      if (status === 'upcoming') return 'b-gray';
      return 'b-blue';
    },
    statusLabel(status) {
      if (status === 'verified') return '✓ प्रमाणित अभिलेख';
      if (status === 'collecting') return '⏳ संकलनाधीन';
      if (status === 'upcoming') return '📝 आगामी घराणे';
      return status;
    }
  };

  window.SS.bindLightbox = function () {
    const items = Array.from(document.querySelectorAll('.gal-item[data-full]'));
    if (!items.length) return;
    let lb = document.querySelector('.lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.innerHTML = `
        <button class="lb-close" aria-label="बंद करा">×</button>
        <button class="lb-prev" aria-label="मागील">‹</button>
        <div class="lb-inner">
          <img src="" alt="">
          <div class="lb-cap"></div>
        </div>
        <button class="lb-next" aria-label="पुढील">›</button>`;
      document.body.appendChild(lb);
      lb.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('open'); });
      lb.querySelector('.lb-close').addEventListener('click', () => lb.classList.remove('open'));
    }
    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.lb-cap');
    let cur = 0;
    const show = (i) => {
      cur = (i + items.length) % items.length;
      lbImg.src = items[cur].dataset.full;
      lbCap.textContent = items[cur].dataset.cap || '';
      lb.classList.add('open');
    };
    lb.querySelector('.lb-prev').onclick = () => show(cur - 1);
    lb.querySelector('.lb-next').onclick = () => show(cur + 1);
    items.forEach((el, idx) => { el.onclick = () => show(idx); });
    if (!window._ssLbKeyBound) {
      window._ssLbKeyBound = true;
      document.addEventListener('keydown', (e) => {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') lb.classList.remove('open');
        if (e.key === 'ArrowLeft') lb.querySelector('.lb-prev').click();
        if (e.key === 'ArrowRight') lb.querySelector('.lb-next').click();
      });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.querySelector('.ss-menu-btn');
    const links = document.querySelector('.ss-links');
    if (btn && links) {
      btn.addEventListener('click', () => links.classList.toggle('open'));
    }
    window.SS.bindLightbox();
  });
})();
