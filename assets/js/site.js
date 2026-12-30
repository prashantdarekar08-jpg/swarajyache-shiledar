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

  // Smooth Marathi-digit KPI counter animation (respects reduced motion)
  window.SS.animateKpis = function (container) {
    const scope = container || document;
    const vals = Array.from(scope.querySelectorAll('.kpi-val')).filter(el => !el.dataset.ssCounted);
    if (!vals.length) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const toLatin = s => String(s).replace(/[०-९]/g, d => String('०१२३४५६७८९'.indexOf(d)));
    const toMr = n => window.SS.toMarathiDigits(n);

    function runCounter(el) {
      if (el.dataset.ssCounted) return;
      el.dataset.ssCounted = '1';
      const raw = (el.textContent || '').trim();
      const latin = toLatin(raw).replace(/,/g, '');

      // Case 1: Year range like 1670–1898
      const mRange = latin.match(/^(\d{3,4})\s*[–-]\s*(\d{3,4})$/);
      if (mRange) {
        const a = parseInt(mRange[1], 10);
        const b = parseInt(mRange[2], 10);
        const startA = Math.max(1000, a - 120);
        const startB = Math.max(a, b - 120);
        const dur = 1350;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const e = 1 - Math.pow(1 - p, 3);
          const curA = Math.round(startA + (a - startA) * e);
          const curB = Math.round(startB + (b - startB) * e);
          el.textContent = p < 1 ? `${toMr(curA)}–${toMr(curB)}` : raw;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        return;
      }

      // Case 2: Number with optional prefix/suffix (e.g. ११६, १८१९५, २७८७+, ४०, ९ पाने)
      const mNum = latin.match(/^([^\d]*)(\d+)(.*)$/);
      if (!mNum) return;
      const prefix = mNum[1];
      const target = parseInt(mNum[2], 10);
      const suffix = mNum[3];
      if (!Number.isFinite(target) || target <= 0 || target > 10000000) return;

      const dur = target > 500 ? 1550 : 1150;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 4);
        const cur = Math.round(target * e);
        el.textContent = p < 1 ? `${prefix}${toMr(cur)}${suffix}` : raw;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            runCounter(en.target);
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.15 });
      vals.forEach(el => io.observe(el));
    } else {
      vals.forEach(runCounter);
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.querySelector('.ss-menu-btn');
    const links = document.querySelector('.ss-links');
    if (btn && links) {
      btn.addEventListener('click', () => links.classList.toggle('open'));
    }
    window.SS.bindLightbox();
    window.SS.animateKpis(document);
  });
})();
