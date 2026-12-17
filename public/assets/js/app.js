/* ==========================================================================
   ROBOCIRCUIT — SHARED UI + LANDING
   Theme, navigation, overlays, toasts, WhatsApp links, reveal, countdown,
   category filtering, tilt/parallax, timeline, prizes, judges, sponsors,
   winners, workshops, FAQ and the highlights modal.
   Exposes window.RB for category.js and register.js.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = window.CONFIG || {};
  var DATA = window.EVENT_DATA || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ------------------------------------------------------------------ utils */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNumber(n) {
    var value = String(Math.round(Number(n) || 0));
    if (value.length <= 3) return value;
    var last3 = value.slice(-3);
    var rest = value.slice(0, -3);
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return rest + ',' + last3;
  }

  function money(n) {
    return (CONFIG.currency || '৳') + formatNumber(n);
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function storage(key, value) {
    if (value === undefined) return read(key, null);
    return write(key, value);
  }

  function whatsapp(message) {
    var text = message || 'Hi, I have a question about the robotics challenge';
    return 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(text);
  }

  function category(id) {
    var list = (DATA.categories || []);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function registerURL(id) {
    return '/register' + (id ? '?category=' + encodeURIComponent(id) : '');
  }

  function svgIcon(name, cls) {
    return '<i data-lucide="' + esc(name) + '" class="' + (cls || 'h-4 w-4') + '" aria-hidden="true"></i>';
  }

  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 3000);
  }

  function isClosed() {
    var deadline = DATA.event && DATA.event.registrationDeadline;
    if (!deadline) return false;
    return Date.now() > new Date(deadline).getTime();
  }

  function dateLabel(value, opts) {
    var d = new Date(value);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', opts || { day: '2-digit', month: 'short', year: 'numeric' });
  }

  window.RB = {
    esc: esc,
    money: money,
    formatNumber: formatNumber,
    whatsapp: whatsapp,
    category: category,
    registerURL: registerURL,
    read: read,
    write: write,
    toast: toast,
    icons: icons,
    isClosed: isClosed,
    dateLabel: dateLabel,
    initFade: initFade,
    initTilt: initTilt,
    observeReveal: initReveal
  };

  /* --------------------------------------------------------------- overlays */
  var scrollLocks = 0;
  var lastFocus = null;

  function lockScroll() {
    scrollLocks += 1;
    document.body.style.overflow = 'hidden';
  }
  function unlockScroll() {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) document.body.style.overflow = '';
  }

  function focusable(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.offsetParent !== null || el === document.activeElement; }
    );
  }

  function trapFocus(e, container) {
    if (e.key !== 'Tab') return;
    var nodes = focusable(container);
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------ theme */
  function setMetaTheme(dark) {
    var color = dark ? '#05070D' : '#F3F7FB';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      meta.setAttribute('content', color);
    });
  }

  function initTheme() {
    var dark = document.documentElement.classList.contains('dark');
    setMetaTheme(dark);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', next);
        document.documentElement.style.colorScheme = next ? 'dark' : 'light';
        try { localStorage.setItem((CONFIG.storageKeys && CONFIG.storageKeys.theme) || 'rb.theme.v1', next ? 'dark' : 'light'); } catch (err) {}
        setMetaTheme(next);
        document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
          b.setAttribute('aria-pressed', next ? 'true' : 'false');
          b.setAttribute('aria-label', next ? 'Switch to light theme' : 'Switch to dark theme');
        });
        if (window.lucide) lucide.createIcons();
      });
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    });
    requestAnimationFrame(function () {
      document.documentElement.classList.add('theme-anim');
    });
  }

  /* ---------------------------------------------------------------- chrome */
  function initChrome() {
    var header = document.querySelector('.site-header');
    var backTop = document.getElementById('back-top');
    function onScroll() {
      if (header) header.classList.toggle('is-stuck', window.scrollY > 12);
      if (backTop) backTop.classList.toggle('is-visible', window.scrollY > 700);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backTop) {
      backTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      });
    }

    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    var current = location.pathname.split('/').pop() || '/';
    document.querySelectorAll('[data-page]').forEach(function (link) {
      if (link.getAttribute('data-page') === current) link.classList.add('is-active');
    });
  }

  /* ----------------------------------------------------------------- drawer */
  var drawer = null;
  var scrim = null;
  var drawerClose = null;

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    scrim.classList.add('is-open');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.getElementById('menu-open').setAttribute('aria-expanded', 'true');
    lockScroll();
    requestAnimationFrame(function () {
      if (drawerClose) drawerClose.focus({ preventScroll: true });
    });
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    scrim.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    var open = document.getElementById('menu-open');
    if (open) open.setAttribute('aria-expanded', 'false');
    unlockScroll();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  function initDrawer() {
    drawer = document.getElementById('menu-drawer');
    scrim = document.getElementById('scrim');
    drawerClose = document.getElementById('menu-close');
    if (!drawer) return;

    var open = document.getElementById('menu-open');
    if (open) open.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (scrim) scrim.addEventListener('click', closeDrawer);
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ------------------------------------------------------------ WhatsApp UI */
  function initWhatsApp() {
    document.querySelectorAll('[data-wa]').forEach(function (link) {
      var message = link.getAttribute('data-wa');
      link.setAttribute('href', whatsapp(message));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    });

    var bubble = document.getElementById('wa-bubble');
    if (!bubble) return;
    bubble.setAttribute('href', whatsapp('Hi, I have a question about the robotics challenge'));
    try {
      if (!sessionStorage.getItem('rb.bubble.hint')) {
        setTimeout(function () {
          bubble.classList.add('bubble-hint');
          setTimeout(function () { bubble.classList.remove('bubble-hint'); }, 4500);
        }, 4000);
        sessionStorage.setItem('rb.bubble.hint', '1');
      }
    } catch (err) {}
  }

  /* --------------------------------------------------------------- reveal */
  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  function animateNumber(el) {
    var target = Number(el.getAttribute('data-count'));
    var isMoney = el.hasAttribute('data-money');
    if (!isFinite(target)) return;
    if (reduceMotion.matches) {
      el.textContent = isMoney ? money(target) : formatNumber(target);
      return;
    }
    var start = performance.now();
    var duration = 1100;
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var value = Math.round(target * eased);
      el.textContent = isMoney ? money(value) : formatNumber(value);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateNumber);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateNumber(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------------------------------------- countdown */
  function initCountdown() {
    var root = document.getElementById('countdown');
    if (!root) return;
    var deadline = new Date(DATA.event.registrationDeadline).getTime();
    var label = document.getElementById('countdown-label');
    if (label) label.textContent = 'Registration closes';

    var cells = {
      days: root.querySelector('[data-cd="days"]'),
      hours: root.querySelector('[data-cd="hours"]'),
      minutes: root.querySelector('[data-cd="minutes"]'),
      seconds: root.querySelector('[data-cd="seconds"]')
    };

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      var diff = deadline - Date.now();
      if (diff <= 0) {
        root.classList.add('is-closed');
        root.innerHTML = '<div class="count-cell col-span-4 !py-4"><span class="count-num" style="font-size:1.05rem">REGISTRATION CLOSED</span><span class="count-label">The 2026 line-up is locked</span></div>';
        document.querySelectorAll('[data-register-cta]').forEach(function (btn) {
          btn.textContent = 'Registration closed';
          btn.setAttribute('aria-disabled', 'true');
          btn.classList.add('opacity-60');
          if (btn.tagName === 'A') btn.addEventListener('click', function (e) { e.preventDefault(); toast('Registration is closed. Message us to join the waitlist.'); });
        });
        clearInterval(timer);
        return;
      }
      var seconds = Math.floor(diff / 1000);
      var days = Math.floor(seconds / 86400);
      seconds -= days * 86400;
      var hours = Math.floor(seconds / 3600);
      seconds -= hours * 3600;
      var minutes = Math.floor(seconds / 60);
      seconds -= minutes * 60;
      if (cells.days) cells.days.textContent = pad(days);
      if (cells.hours) cells.hours.textContent = pad(hours);
      if (cells.minutes) cells.minutes.textContent = pad(minutes);
      if (cells.seconds) cells.seconds.textContent = pad(seconds);
    }

    tick();
    var timer = setInterval(tick, 1000);
  }

  /* --------------------------------------------------------------- categories */
  function categoryLevelsText(c) {
    return c.level.join(' · ');
  }

  function prizePool(c) {
    return (c.prize || []).reduce(function (sum, n) { return sum + n; }, 0);
  }

  function categoryCard(c, index, total) {
    var span = 'xl:col-span-4';
    var media = 'h-[200px]';
    var extra = '';
    if (total === 1) { span = 'xl:col-span-12'; media = 'h-[260px]'; }
    else if (index === 0) { span = total > 2 ? 'xl:col-span-7' : 'xl:col-span-6'; media = 'h-[240px]'; }
    else if (index === 1) { span = total > 2 ? 'xl:col-span-5' : 'xl:col-span-6'; media = 'h-[240px]'; }
    else if (index === 5 && total >= 6) {
      span = 'xl:col-span-12 xl:flex-row';
      media = 'h-[230px] xl:h-auto xl:min-h-[300px] xl:w-[44%]';
      extra = 'xl:w-[56%]';
    }

    return '' +
      '<article class="category-card neon-card tilt ' + span + '" data-tilt data-reveal data-reveal-delay="' + Math.min(4, (index % 4) + 1) + '">' +
        '<span class="hud-frame" aria-hidden="true"></span>' +
        '<div class="category-media ' + media + ' relative z-[1]">' +
          '<img src="' + esc(c.image) + '" alt="' + esc(c.imageAlt) + '" width="900" height="600" loading="lazy" decoding="async" data-fade data-fallback="/assets/img/fallback-square.svg">' +
          '<span class="absolute left-4 top-4 category-icon">' + svgIcon(c.icon, 'h-5 w-5') + '</span>' +
          '<div class="on-media">' +
            '<p class="category-index">CAT / ' + String(index + 1).padStart(2, '0') + ' · ' + esc(c.level[0].toUpperCase()) + '</p>' +
            '<h3 class="category-title display mt-1">' + esc(c.name) + '</h3>' +
            '<p class="mt-1 text-[12px] leading-snug text-white/65">' + esc(c.tagline) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="category-body relative z-[1] ' + extra + '">' +
          '<div class="category-meta">' +
            c.level.map(function (lvl) { return '<span class="tag">' + esc(lvl) + '</span>'; }).join('') +
          '</div>' +
          '<p class="mt-3 text-[12.5px] leading-relaxed text-muted">' + esc(c.description) + '</p>' +
          '<div class="category-facts mt-4">' +
            '<span>Team <b>' + c.teamMin + '–' + c.teamMax + '</b></span>' +
            '<span>Fee <b>' + money(c.fee) + '</b></span>' +
            '<span>Pool <b>' + money(prizePool(c)) + '</b></span>' +
          '</div>' +
          '<div class="category-actions">' +
            '<a href="/category?id=' + encodeURIComponent(c.id) + '" class="btn btn-ghost btn-sm">Rules</a>' +
            '<a href="' + registerURL(c.id) + '" class="btn btn-primary btn-sm" data-register-cta>Register team</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function initCategories() {
    var grid = document.getElementById('category-grid');
    if (!grid) return;
    var filterBox = document.getElementById('category-filter');
    var countEl = document.getElementById('category-count');
    var reset = document.getElementById('category-reset');
    var list = DATA.categories || [];
    var active = 'All';

    function render() {
      var filtered = active === 'All' ? list : list.filter(function (c) { return c.level.indexOf(active) !== -1; });
      grid.innerHTML = filtered.length
        ? filtered.map(function (c, i) { return categoryCard(c, i, filtered.length); }).join('')
        : '<div class="empty-state xl:col-span-12">' +
            '<span class="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-muted">' + svgIcon('search-x', 'h-5 w-5') + '</span>' +
            '<h3 class="mt-3 font-display text-xl font-semibold">No categories at this level yet</h3>' +
            '<p class="mx-auto mt-1 max-w-[36ch] text-[12.5px] text-muted">Try another level or reset the filter to see all six arenas.</p>' +
            '<button type="button" class="btn btn-ghost btn-sm mt-4" data-reset-filter>Reset filter</button>' +
          '</div>';

      if (countEl) countEl.textContent = filtered.length + (filtered.length === 1 ? ' arena' : ' arenas');
      if (reset) reset.classList.toggle('hidden', active === 'All');
      icons();
      initFade();
      initTilt();
      document.querySelectorAll('#category-grid [data-reveal]').forEach(function (el) {
        el.classList.add('is-in');
      });
      if (window.RB) window.RB.filterActive = active;
    }

    if (filterBox) {
      filterBox.innerHTML = ['All', 'School', 'College', 'University'].map(function (level) {
        var count = level === 'All' ? list.length : list.filter(function (c) { return c.level.indexOf(level) !== -1; }).length;
        return '<button type="button" class="chip" data-level="' + level + '" aria-pressed="' + (level === 'All') + '">' + level + ' <span class="chip-count">' + count + '</span></button>';
      }).join('');
      filterBox.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-level]');
        if (!btn) return;
        active = btn.getAttribute('data-level');
        filterBox.querySelectorAll('[data-level]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        render();
      });
    }

    if (reset) reset.addEventListener('click', function () {
      active = 'All';
      if (filterBox) filterBox.querySelectorAll('[data-level]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-level') === 'All' ? 'true' : 'false'); });
      render();
    });

    grid.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset-filter]')) {
        active = 'All';
        if (filterBox) filterBox.querySelectorAll('[data-level]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-level') === 'All' ? 'true' : 'false'); });
        render();
      }
    });

    if (isClosed()) {
      grid.addEventListener('click', function (e) {
        var cta = e.target.closest('[data-register-cta]');
        if (cta && cta.getAttribute('aria-disabled') === 'true') e.preventDefault();
      });
    }

    render();
  }

  /* ---------------------------------------------------------------- timeline */
  function initTimeline() {
    var wrap = document.getElementById('timeline-track');
    if (!wrap) return;
    var items = DATA.timeline || [];
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var currentIndex = -1;
    items.forEach(function (item, i) {
      if (new Date(item.date + 'T00:00:00').getTime() <= today.getTime()) currentIndex = i;
    });

    wrap.innerHTML = '<div class="timeline-line" aria-hidden="true"></div><div class="timeline-progress" id="timeline-progress" aria-hidden="true"></div>' +
      items.map(function (item, i) {
        var state = i < currentIndex ? 'is-done' : (i === currentIndex ? 'is-current' : '');
        return '<div class="timeline-item ' + state + '">' +
          '<span class="timeline-dot" aria-hidden="true"></span>' +
          '<p class="timeline-date">' + esc(dateLabel(item.date)) + '</p>' +
          '<h3 class="timeline-label">' + esc(item.label) + '</h3>' +
          '<p class="timeline-desc">' + esc(item.desc) + '</p>' +
          (i === currentIndex ? '<span class="timeline-badge">In progress</span>' : '') +
        '</div>';
      }).join('');

    var progress = document.getElementById('timeline-progress');
    if (progress && items.length > 1) {
      var pct = currentIndex < 0 ? 0 : Math.max(4, Math.round((currentIndex / (items.length - 1)) * 100));
      progress.style.width = pct + '%';
      progress.style.height = pct + '%';
    }
  }

  /* ------------------------------------------------------------------ prizes */
  function initPrizes() {
    var podium = document.getElementById('podium');
    if (!podium) return;
    var overall = (DATA.prizes && DATA.prizes.overall) || [];
    var order = [1, 0, 2];
    podium.innerHTML = order.map(function (i, n) {
      var p = overall[i];
      if (!p) return '';
      var cls = i === 0 ? 'first' : (i === 1 ? 'second' : 'third');
      return '<div class="podium-step ' + cls + '" data-reveal data-reveal-delay="' + n + '">' +
        '<span class="hud-frame" aria-hidden="true"></span>' +
        '<span class="podium-medal">' + svgIcon(p.icon, 'h-6 w-6') + '</span>' +
        '<p class="podium-place">' + esc(p.place) + '</p>' +
        '<p class="podium-amount">' + money(p.amount) + '</p>' +
        '<p class="podium-note">' + esc(p.note) + '</p>' +
      '</div>';
    }).join('');

    var special = document.getElementById('special-awards');
    if (special) {
      special.innerHTML = ((DATA.prizes && DATA.prizes.special) || []).map(function (a, i) {
        return '<div class="special-award" data-reveal data-reveal-delay="' + Math.min(4, (i % 4) + 1) + '">' +
          svgIcon(a.icon, 'h-4 w-4') +
          '<div class="min-w-0"><p class="truncate text-[12px] font-semibold">' + esc(a.title) + '</p>' +
          '<p class="mono text-[11px] text-muted">' + money(a.amount) + '</p></div>' +
        '</div>';
      }).join('');
    }
  }

  /* ------------------------------------------------------------------ judges */
  function initJudges() {
    var grid = document.getElementById('judges-grid');
    if (!grid) return;
    grid.innerHTML = (DATA.judges || []).map(function (j, i) {
      return '<button type="button" class="flip block w-full text-left" data-flip aria-pressed="false" aria-label="Show bio for ' + esc(j.name) + '" data-reveal data-reveal-delay="' + Math.min(4, (i % 4) + 1) + '">' +
        '<span class="flip-inner">' +
          '<span class="flip-face flip-front">' +
            '<span class="flip-hint">' + svgIcon('rotate-3d', 'h-3 w-3') + ' Bio</span>' +
            '<img src="' + esc(j.photo) + '" alt="Portrait of ' + esc(j.name) + '" width="600" height="700" loading="lazy" decoding="async" data-fade data-fallback="/assets/img/fallback-avatar.svg">' +
            '<span class="flip-caption">' +
              '<span class="font-display text-[15px] font-semibold leading-tight">' + esc(j.name) + '</span>' +
              '<span class="mt-0.5 text-[10.5px] uppercase tracking-[0.12em] text-muted">' + esc(j.role) + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="flip-face flip-back">' +
            '<span class="tag tag-accent w-fit">' + esc(j.role) + '</span>' +
            '<span class="font-display text-[17px] font-semibold leading-tight">' + esc(j.name) + '</span>' +
            '<span class="text-[11px] text-primary">' + esc(j.org) + '</span>' +
            '<span class="mt-1 text-[12px] leading-relaxed text-muted">' + esc(j.bio) + '</span>' +
          '</span>' +
        '</span>' +
      '</button>';
    }).join('');

    grid.addEventListener('click', function (e) {
      var flip = e.target.closest('[data-flip]');
      if (!flip) return;
      var open = flip.classList.toggle('is-flipped');
      flip.setAttribute('aria-pressed', open ? 'true' : 'false');
      flip.setAttribute('aria-label', (open ? 'Hide' : 'Show') + ' bio for ' + flip.querySelector('.flip-back .font-display').textContent);
    });

    var workshopBox = document.getElementById('workshops');
    if (workshopBox) {
      workshopBox.innerHTML = (DATA.workshops || []).map(function (w) {
        return '<div class="flex items-start gap-4 border-b border-line py-4 last:border-0">' +
          '<span class="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line bg-surface text-primary">' + svgIcon(w.icon, 'h-5 w-5') + '</span>' +
          '<div class="min-w-0 flex-1">' +
            '<p class="mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">' + esc(w.date) + ' · ' + esc(w.time) + '</p>' +
            '<h3 class="mt-0.5 font-display text-[15px] font-semibold">' + esc(w.title) + '</h3>' +
            '<p class="mt-0.5 text-[12px] leading-relaxed text-muted">' + esc(w.desc) + '</p>' +
          '</div>' +
          '<span class="tag shrink-0">Free</span>' +
        '</div>';
      }).join('');
    }
  }

  /* ---------------------------------------------------------------- sponsors */
  function initSponsors() {
    var wrap = document.getElementById('sponsors-wall');
    if (!wrap) return;
    var tiers = ['Platinum', 'Gold', 'Knowledge', 'Community'];
    wrap.innerHTML = tiers.map(function (tier) {
      var list = (DATA.sponsors || []).filter(function (s) { return s.tier === tier; });
      var cols = tier === 'Platinum' ? 'sm:grid-cols-2' : (tier === 'Gold' ? 'sm:grid-cols-3' : (tier === 'Knowledge' ? 'sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'));
      return '<div class="mb-8 last:mb-0">' +
        '<div class="mb-3 flex items-center gap-3">' +
          '<span class="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">' + tier + ' partners</span>' +
          '<span class="h-px flex-1 bg-line"></span>' +
          '<span class="mono text-[10px] text-muted">0' + (tiers.indexOf(tier) + 1) + '</span>' +
        '</div>' +
        '<div class="grid gap-3 ' + cols + '">' +
          list.map(function (s) {
            return '<div class="sponsor-tile ' + tier.toLowerCase() + '">' + esc(s.name) + '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');
  }

  /* ----------------------------------------------------------------- winners */
  function initWinners() {
    var grid = document.getElementById('winners-grid');
    if (!grid) return;
    grid.innerHTML = (DATA.winners || []).map(function (w, i) {
      var span = 'xl:col-span-4';
      var height = 'h-[280px]';
      if (i === 0) { span = 'xl:col-span-7'; height = 'h-[380px]'; }
      else if (i === 1) { span = 'xl:col-span-5'; height = 'h-[380px]'; }
      else if (i === 4) { span = 'xl:col-span-4 xl:col-start-5'; height = 'h-[300px]'; }
      return '<figure class="winner-card ' + span + ' ' + height + '" data-reveal data-reveal-delay="' + Math.min(4, (i % 4) + 1) + '">' +
        '<img src="' + esc(w.image) + '" alt="' + esc(w.imageAlt) + '" width="900" height="900" loading="lazy" decoding="async" data-fade data-fallback="/assets/img/fallback-square.svg">' +
        '<span class="winner-overlay" aria-hidden="true"></span>' +
        '<figcaption class="winner-body">' +
          '<p class="winner-year">' + esc(w.year) + ' · ' + esc(w.category) + '</p>' +
          '<p class="winner-team display mt-1">' + esc(w.team) + '</p>' +
          '<p class="text-[11px] text-white/70">' + esc(w.institution) + '</p>' +
          '<p class="mt-2 hidden max-w-[42ch] text-[11.5px] leading-snug text-white/75 sm:block">' + esc(w.project) + '</p>' +
        '</figcaption>' +
      '</figure>';
    }).join('');
  }

  /* --------------------------------------------------------------------- faq */
  function initFaq() {
    document.querySelectorAll('[data-faq]').forEach(function (box) {
      var items = DATA.faq || [];
      box.innerHTML = items.map(function (f, i) {
        var id = 'faq-' + i;
        return '<div class="acc-item' + (i === 0 ? ' is-open' : '') + '">' +
          '<button type="button" class="acc-trigger" aria-expanded="' + (i === 0) + '" aria-controls="' + id + '">' +
            '<span>' + esc(f.q) + '</span>' +
            '<span class="acc-icon">' + svgIcon('plus', 'h-3 w-3') + '</span>' +
          '</button>' +
          '<div class="acc-panel" id="' + id + '" role="region"' + (i === 0 ? '' : ' hidden') + '><div><p>' + esc(f.a) + '</p></div></div>' +
        '</div>';
      }).join('');
    });

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('.acc-trigger');
      if (!trigger) return;
      var item = trigger.closest('.acc-item');
      var panel = document.getElementById(trigger.getAttribute('aria-controls'));
      var isOpen = item.classList.contains('is-open');

      // Accordions behave as a single-open group inside their wrapper.
      var group = item.parentElement;
      group.querySelectorAll('.acc-item').forEach(function (other) {
        other.classList.remove('is-open');
        var t = other.querySelector('.acc-trigger');
        var p = other.querySelector('.acc-panel');
        if (t) t.setAttribute('aria-expanded', 'false');
        if (p) p.hidden = true;
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        if (panel) panel.hidden = false;
      }
    });
  }

  /* ---------------------------------------------------------------- video modal */
  var videoModal = null;
  var videoEl = null;
  var videoTrigger = null;

  function openVideo(src) {
    if (!videoModal) return;
    lastFocus = document.activeElement;
    videoModal.classList.add('is-open');
    videoModal.setAttribute('aria-hidden', 'false');
    lockScroll();
    if (videoEl) {
      if (src) videoEl.setAttribute('src', src);
      videoEl.currentTime = 0;
      var play = videoEl.play();
      if (play && play.catch) play.catch(function () {});
    }
    requestAnimationFrame(function () {
      var close = document.getElementById('video-close');
      if (close) close.focus({ preventScroll: true });
    });
  }

  function closeVideo() {
    if (!videoModal || !videoModal.classList.contains('is-open')) return;
    videoModal.classList.remove('is-open');
    videoModal.setAttribute('aria-hidden', 'true');
    if (videoEl) { videoEl.pause(); videoEl.currentTime = 0; }
    unlockScroll();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  function initVideo() {
    videoModal = document.getElementById('video-modal');
    videoEl = document.getElementById('highlight-video');
    if (!videoModal) return;
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-video]');
      if (trigger) {
        e.preventDefault();
        openVideo(trigger.getAttribute('data-video') || (videoEl && videoEl.getAttribute('data-src')));
        return;
      }
      if (e.target.closest('[data-video-close]')) closeVideo();
    });
    videoModal.setAttribute('aria-hidden', 'true');
  }

  /* --------------------------------------------------------------------- tilt */
  function initTilt() {
    if (reduceMotion.matches || !finePointer.matches) return;
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      if (el._tiltReady) return;
      el._tiltReady = true;
      var raf = 0;
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = el.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width;
          var y = (e.clientY - r.top) / r.height;
          var rx = (0.5 - y) * 7.5;
          var ry = (x - 0.5) * 9;
          el.classList.add('is-tilting');
          el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
          el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
          el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        });
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  function initHeroParallax() {
    var stage = document.getElementById('hero-stage');
    if (!stage || reduceMotion.matches || !finePointer.matches) return;
    var robot = stage.querySelector('.hero-robot');
    var layer = stage.querySelector('[data-parallax-layer]');
    var raf = 0;
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        if (robot) {
          robot.style.setProperty('--px', (x * 18).toFixed(1) + 'px');
          robot.style.setProperty('--py', (y * 14).toFixed(1) + 'px');
        }
        if (layer) {
          layer.style.transform = 'translate3d(' + (x * -10).toFixed(1) + 'px,' + (y * -8).toFixed(1) + 'px,0)';
        }
      });
    }, { passive: true });
    stage.addEventListener('pointerleave', function () {
      if (robot) { robot.style.setProperty('--px', '0px'); robot.style.setProperty('--py', '0px'); }
      if (layer) layer.style.transform = '';
    });
  }

  /* --------------------------------------------------------------- image fade */
  function initFade() {
    document.querySelectorAll('img[data-fade]').forEach(function (img) {
      if (img._fadeReady) return;
      img._fadeReady = true;
      function done() { img.classList.add('is-loaded'); }
      function fail() {
        var fallback = img.getAttribute('data-fallback') || '/assets/img/fallback-wide.svg';
        img.onerror = null;
        img.removeAttribute('data-fallback');
        img.src = fallback;
        done();
      }
      img.addEventListener('load', done);
      img.addEventListener('error', fail);
      if (img.complete) {
        if (img.naturalWidth > 0) done();
        else fail();
      }
    });
  }

  /* ------------------------------------------------------------------ menu/nav */
  function initScrollSpy() {
    if (!document.querySelector('[data-spy]')) return;
    if (!('IntersectionObserver' in window)) return;
    var sections = document.querySelectorAll('main section[id]');
    var links = document.querySelectorAll('.nav-link[href^="#"]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* -------------------------------------------------------------------- boot */
  function init() {
    initTheme();
    initChrome();
    initDrawer();
    initWhatsApp();
    initCounters();
    initCountdown();
    initCategories();
    initTimeline();
    initPrizes();
    initJudges();
    initSponsors();
    initWinners();
    initFaq();
    initVideo();
    initReveal();
    initTilt();
    initHeroParallax();
    initFade();
    initScrollSpy();
    icons();

    document.addEventListener('keydown', function (e) {
      var modalOpen = videoModal && videoModal.classList.contains('is-open');
      var drawerOpen = drawer && drawer.classList.contains('is-open');
      if (e.key === 'Escape') {
        if (modalOpen) closeVideo();
        else if (drawerOpen) closeDrawer();
        return;
      }
      if (modalOpen) trapFocus(e, videoModal);
      else if (drawerOpen) trapFocus(e, drawer);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && drawer && drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
