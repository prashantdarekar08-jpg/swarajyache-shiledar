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

  // Bidirectional English (Roman) <-> Marathi (Devanagari) Phonetic Search
  const DEV_MAP = {
    'अ':'a','आ':'a','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'r',
    'ए':'e','ऐ':'e','ओ':'o','औ':'o',
    'क':'k','ख':'k','ग':'g','घ':'g','ङ':'n',
    'च':'c','छ':'c','ज':'j','झ':'j','ञ':'n',
    'ट':'t','ठ':'t','ड':'d','ढ':'d','ण':'n',
    'त':'t','थ':'t','द':'d','ध':'d','न':'n',
    'प':'p','फ':'p','ब':'b','भ':'b','म':'m',
    'य':'y','र':'r','ल':'l','ळ':'l','व':'v',
    'श':'s','ष':'s','स':'s','ह':'h',
    'ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'r',
    'े':'e','ै':'e','ो':'o','ौ':'o','्':'',
    'ं':'n','ँ':'n','ः':'',
    '०':'0','१':'1','२':'2','३':'3','४':'4','५':'5','६':'6','७':'7','८':'8','९':'9'
  };
  const keyCache = new Map();
  const keyCacheNoN = new Map();
  function normLatin(s) {
    return s.toLowerCase()
      .replace(/dny|gny|gy/g, 'dn')
      .replace(/chh|ch/g, 'c')
      .replace(/sh/g, 's')
      .replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/jh/g, 'j')
      .replace(/th/g, 't').replace(/dh/g, 'd').replace(/ph/g, 'p').replace(/bh/g, 'b')
      .replace(/wh|vh|w/g, 'v').replace(/f/g, 'p').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks')
      .replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, '$1');
  }
  function phoneticKey(tok, keepNasal) {
    const cache = keepNasal ? keyCache : keyCacheNoN;
    const cached = cache.get(tok);
    if (cached !== undefined) return cached;
    let t = String(tok).replace(/क्ष/g, 'ks').replace(/ज्ञ/g, 'dn').replace(/ळ/g, 'l');
    let out = '';
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      out += DEV_MAP[ch] !== undefined ? DEV_MAP[ch] : ch;
    }
    let s = normLatin(out).replace(/[^a-z0-9]/g, '');
    let res = '';
    if (s) {
      const head = s[0];
      let rest = s.slice(1).replace(/[aeiouy]/g, '');
      if (!keepNasal) rest = rest.replace(/[nm]/g, '');
      res = (head + rest).replace(/(.)\1+/g, '$1');
    }
    if (cache.size < 15000) cache.set(tok, res);
    return res;
  }
  window.SS.matchesSearch = function (hayText, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return true;
    const hayL = String(hayText || '').toLowerCase();
    if (hayL.includes(q)) return true;
    const tokens = q.split(/\s+/).filter(Boolean);
    const hayWords = hayL.split(/[\s,./•()\-:;।]+/).filter(Boolean);
    let hayKeys = null;
    let hayKeysNoN = null;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (hayL.includes(tok)) continue;
      if (!/[a-z]/.test(tok)) return false;
      if (!hayKeys) {
        hayKeys = hayWords.map(w => phoneticKey(w, true));
      }
      const tk = phoneticKey(tok, true);
      let hit = false;
      if (tk) {
        for (let j = 0; j < hayKeys.length; j++) {
          const hk = hayKeys[j];
          if (hk && (hk.startsWith(tk) || (tk.length >= 3 && hk.includes(tk)))) { hit = true; break; }
        }
      }
      if (!hit) {
        const tkN = phoneticKey(tok, false);
        if (tkN && tkN.length >= 3) {
          if (!hayKeysNoN) hayKeysNoN = hayWords.map(w => phoneticKey(w, false));
          for (let j = 0; j < hayKeysNoN.length; j++) {
            const hk = hayKeysNoN[j];
            if (hk && (hk.startsWith(tkN) || hk.includes(tkN))) { hit = true; break; }
          }
        }
      }
      if (!hit) return false;
    }
    return true;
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

  // Letter-only golden flare wipe layer for hero h1 (keeps base text unclipped)
  function attachHeroFlare() {
    document.querySelectorAll('.hero h1').forEach(h1 => {
      if (h1.querySelector('.ss-h1-wrap')) return;
      const txt = h1.textContent.trim();
      if (!txt) return;
      h1.textContent = '';
      const wrap = document.createElement('span');
      wrap.className = 'ss-h1-wrap';
      const baseSpan = document.createElement('span');
      baseSpan.className = 'ss-h1-base';
      baseSpan.textContent = txt;
      const shineSpan = document.createElement('span');
      shineSpan.className = 'ss-h1-shine';
      shineSpan.setAttribute('aria-hidden', 'true');
      shineSpan.textContent = txt;
      wrap.appendChild(baseSpan);
      wrap.appendChild(shineSpan);
      h1.appendChild(wrap);
    });
  }

  function bindParakramCopy() {
    document.querySelectorAll('.btn-copy-post, #btnCopyParakram').forEach(btn => {
      if (btn.dataset.ssCopyBound) return;
      btn.dataset.ssCopyBound = '1';
      btn.addEventListener('click', () => {
        const card = btn.closest('.parakram-card') || document.getElementById('parakramStory');
        if (!card) return;
        const title = (card.querySelector('.parakram-title')?.textContent || '').trim();
        const paras = Array.from(card.querySelectorAll('.parakram-body > p:not(.parakram-quote)'))
          .map(p => p.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
        const hls = Array.from(card.querySelectorAll('.parakram-hl')).map(hl => {
          const s = (hl.querySelector('small')?.textContent || '').trim();
          const v = (hl.querySelector('strong')?.textContent || '').trim();
          return (s && v) ? `${s}: ${v}` : v;
        }).filter(Boolean);
        const quote = (card.querySelector('.parakram-quote')?.textContent || '').replace(/\s+/g, ' ').trim();
        const parts = [];
        if (title) parts.push(`🚩 ${title} 🚩`);
        if (paras.length) parts.push(paras.join('\n\n'));
        if (hls.length) parts.push(hls.join('\n'));
        if (quote) parts.push(quote);
        parts.push(`संपूर्ण नोंदी व Archive.org पुरावे पहा:\n${window.location.href.split('#')[0]}`);
        const txt = parts.join('\n\n');
        const origLabel = btn.textContent;
        const ok = () => {
          btn.textContent = '✓ पोस्ट कॉपी झाली!';
          setTimeout(() => { btn.textContent = origLabel; }, 2400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(ok).catch(() => window.prompt('पोस्ट कॉपी करा:', txt));
        } else {
          window.prompt('पोस्ट कॉपी करा:', txt);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.querySelector('.ss-menu-btn');
    const links = document.querySelector('.ss-links');
    if (btn && links) {
      btn.addEventListener('click', () => links.classList.toggle('open'));
    }
    window.SS.bindLightbox();
    attachHeroFlare();
    window.SS.animateKpis(document);
    bindParakramCopy();
  });
})();
