/* ==========================================================================
   ROBOCIRCUIT — CATEGORY PAGE
   Reads ?id=<category> from the URL, renders the hero facts, rulebook,
   judging weights, arena specs, category FAQ, a designed not-found state and
   three related arenas. Falls back to a designed state when no id is given.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = window.CONFIG || {};
  var DATA = window.EVENT_DATA || {};
  var esc = window.RB.esc;
  var money = window.RB.money;
  var icons = window.RB.icons;

  function qs(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (err) {
      return null;
    }
  }

  function poolOf(c) {
    return (c.prize || []).reduce(function (sum, n) { return sum + n; }, 0);
  }

  var PLACES = ['1st place', '2nd place', '3rd place'];

  function show(id) {
    ['category-content', 'category-body', 'scoring', 'cat-faq-section', 'cat-related'].forEach(function (el) {
      var node = document.getElementById(el);
      if (node) node.classList.remove('hidden');
    });
  }

  function hide(id) {
    var node = document.getElementById(id);
    if (node) node.classList.add('hidden');
  }

  /* ------------------------------------------------------------- render all */
  function render(c) {
    document.title = c.name + ' — rules, prizes & arena spec · RoboCircuit 2026';

    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', 'RoboCircuit 2026 ' + c.name + ' rules, judging weights, arena specifications and prizes. Team of ' + c.teamMin + '–' + c.teamMax + ' · fee ' + money(c.fee) + ' · top prize ' + money((c.prize || [])[0] || 0) + '.');

    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', c.name + ' — RoboCircuit 2026');
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', c.tagline + ' Rules, judging weights, arena specs and prizes for the ' + c.name + ' arena.');
    var ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute('content', c.image);
    var twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', c.name + ' — RoboCircuit 2026');

    var index = (DATA.categories || []).indexOf(c);
    document.getElementById('cat-crumb').textContent = c.name;
    document.getElementById('cat-icon').innerHTML = '<i data-lucide="' + esc(c.icon) + '" class="h-5 w-5"></i>';
    document.getElementById('cat-number').textContent = 'Arena ' + String(index + 1).padStart(2, '0');
    document.getElementById('cat-levels').textContent = c.level.join(' · ');
    document.getElementById('cat-name').textContent = c.name;
    document.getElementById('cat-tagline').textContent = c.tagline;
    document.getElementById('cat-desc').textContent = c.description;

    var heroImg = document.getElementById('cat-hero-img');
    heroImg.src = c.image;
    heroImg.alt = c.imageAlt;
    document.getElementById('cat-image-caption').textContent = c.name;

    // Facts strip
    document.getElementById('fact-team').textContent = c.teamMin + '–' + c.teamMax + ' members';
    document.getElementById('fact-levels').textContent = c.level.length + ' level' + (c.level.length > 1 ? 's' : '');
    document.getElementById('fact-fee').textContent = money(c.fee);
    document.getElementById('fact-prize').textContent = money((c.prize || [])[0] || 0);

    // Registration links pre-select this category
    var regHref = '/register?category=' + encodeURIComponent(c.id);
    ['cat-register', 'cat-register-aside', 'cat-bar-register'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute('href', regHref);
    });

    var waMsg = 'Hi, I have a question about the RoboCircuit ' + c.name + ' category.';
    ['cat-wa', 'cat-wa-aside', 'cat-wa-faq'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute('data-wa', waMsg);
    });

    document.getElementById('cat-team-tag').textContent = c.teamMin + '–' + c.teamMax + ' members';
    document.getElementById('cat-fee').textContent = money(c.fee);
    document.getElementById('cat-bar-fee').textContent = money(c.fee);
    document.getElementById('cat-bar-name').textContent = c.name;

    // Prizes
    document.getElementById('cat-prizes').innerHTML = (c.prize || []).map(function (amount, i) {
      var medal = ['text-signal', 'text-muted', 'text-primary'][i] || 'text-muted';
      return '<li class="flex items-center justify-between gap-3">' +
        '<span class="flex items-center gap-2 text-muted"><i data-lucide="' + (i === 0 ? 'trophy' : 'medal') + '" class="h-3.5 w-3.5 ' + medal + '"></i>' + PLACES[i] + '</span>' +
        '<b class="mono text-[12.5px]">' + money(amount) + '</b>' +
      '</li>';
    }).join('') +
      '<li class="flex items-center justify-between gap-3 border-t border-line pt-2 text-[11.5px]">' +
        '<span class="text-muted">Category pool</span><b class="mono">' + money(poolOf(c)) + '</b>' +
      '</li>';

    // Rulebook
    document.getElementById('cat-rules').innerHTML = (c.rules || []).map(function (rule, i) {
      return '<li class="flex gap-4 py-4">' +
        '<span class="mono mt-0.5 shrink-0 text-[11px] font-bold text-primary">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<p class="text-[13px] leading-relaxed text-muted">' + esc(rule) + '</p>' +
      '</li>';
    }).join('');

    // Judging weights
    document.getElementById('cat-judging').innerHTML = (c.judging || []).map(function (j) {
      return '<div>' +
        '<div class="flex items-end justify-between gap-4">' +
          '<p class="text-[12.5px] font-semibold">' + esc(j.criterion) + '</p>' +
          '<p class="mono text-[11px] text-muted">' + j.weight + '%</p>' +
        '</div>' +
        '<div class="mt-2 h-2 overflow-hidden rounded-full bg-line">' +
          '<div class="h-full rounded-full" style="width:' + j.weight + '%;background:linear-gradient(90deg,var(--primary),var(--accent));box-shadow:0 0 12px rgb(var(--primary-rgb)/.45)"></div>' +
        '</div>' +
      '</div>';
    }).join('');

    // Arena specs
    document.getElementById('cat-specs').innerHTML = (c.arenaSpecs || []).map(function (spec) {
      var parts = String(spec).split(':');
      var label = parts.length > 1 ? parts[0] : '';
      var value = parts.length > 1 ? parts.slice(1).join(':').trim() : spec;
      return '<li class="rounded-xl border border-line bg-surface/55 p-3.5">' +
        (label ? '<p class="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">' + esc(label) + '</p>' : '') +
        '<p class="mt-1 text-[12.5px] font-medium leading-snug">' + esc(value) + '</p>' +
      '</li>';
    }).join('');

    // Category FAQ (plus two shared answers)
    var faq = (c.faq || []).slice();
    faq.push({ q: 'How do we pay the entry fee?', a: 'Pay manually with bKash, Nagad, Rocket or bank transfer, then enter the transaction ID in the registration form. Our team verifies it on WhatsApp within 24–48 hours.' });
    faq.push({ q: 'Can we enter more than one category?', a: 'One category per registration. Submit the form again with the same team leader phone number to enter a second arena.' });
    document.getElementById('cat-faq').innerHTML = faq.map(function (f, i) {
      var id = 'cat-faq-' + i;
      return '<div class="acc-item' + (i === 0 ? ' is-open' : '') + '">' +
        '<button type="button" class="acc-trigger" aria-expanded="' + (i === 0) + '" aria-controls="' + id + '">' +
          '<span>' + esc(f.q) + '</span><span class="acc-icon"><i data-lucide="plus" class="h-3 w-3"></i></span>' +
        '</button>' +
        '<div class="acc-panel" id="' + id + '" role="region"' + (i === 0 ? '' : ' hidden') + '><div><p>' + esc(f.a) + '</p></div></div>' +
      '</div>';
    }).join('');

    // Related arenas
    var others = (DATA.categories || []).filter(function (item) { return item.id !== c.id; }).slice(0, 3);
    document.getElementById('related-grid').innerHTML = others.map(function (item) {
      return '<a href="/category?id=' + encodeURIComponent(item.id) + '" class="neon-card group relative block overflow-hidden p-4">' +
        '<span class="hud-frame" aria-hidden="true"></span>' +
        '<span class="grid h-10 w-10 place-items-center rounded-lg border border-line bg-surface text-primary"><i data-lucide="' + esc(item.icon) + '" class="h-4 w-4"></i></span>' +
        '<p class="mt-3 font-display text-[16px] font-semibold leading-tight">' + esc(item.name) + '</p>' +
        '<p class="mt-1 line-clamp-2 text-[11.5px] leading-snug text-muted">' + esc(item.tagline) + '</p>' +
        '<p class="mt-3 flex items-center gap-2 text-[10.5px] text-muted"><span>' + item.teamMin + '–' + item.teamMax + ' members</span><span class="h-2.5 w-px bg-line"></span><span>' + money(item.fee) + '</span></p>' +
        '<span class="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">View rules <i data-lucide="arrow-right" class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"></i></span>' +
      '</a>';
    }).join('');

    // Registration closed state
    if (window.RB.isClosed()) {
      var closed = document.getElementById('cat-closed-box');
      if (closed) closed.classList.remove('hidden');
      document.querySelectorAll('[data-register-cta]').forEach(function (btn) {
        btn.setAttribute('aria-disabled', 'true');
        btn.classList.add('opacity-60');
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          window.RB.toast('Registration is closed. Message us to join the waitlist.');
        });
      });
    }

    // Structured data for the category
    var schema = document.getElementById('category-schema');
    if (schema) {
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'EducationalEvent',
        name: 'RoboCircuit 2026 — ' + c.name,
        description: c.description,
        startDate: (DATA.event && DATA.event.finalsDate) || '2027-01-16T09:00:00+06:00',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        image: [c.image],
        location: {
          '@type': 'Place',
          name: (DATA.event && DATA.event.venue) || 'BICC, Dhaka',
          address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' }
        },
        organizer: { '@type': 'Organization', name: (CONFIG.organiser || 'RoboCircuit Foundation') },
        offers: {
          '@type': 'Offer',
          price: String(c.fee),
          priceCurrency: 'BDT',
          availability: window.RB.isClosed() ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
          url: window.location.href
        }
      });
    }
  }

  /* --------------------------------------------------------- not-found state */
  function notFound() {
    document.title = 'Arena not found — RoboCircuit 2026';
    ['category-content', 'category-body', 'scoring', 'cat-faq-section', 'cat-related'].forEach(hide);
    var box = document.getElementById('category-notfound');
    if (box) box.classList.remove('hidden');

    var crumb = document.getElementById('cat-crumb');
    if (crumb) crumb.textContent = 'Not found';

    var links = document.getElementById('notfound-links');
    if (links) {
      links.innerHTML = (DATA.categories || []).map(function (c) {
        return '<a href="/category?id=' + encodeURIComponent(c.id) + '" class="chip">' +
          '<i data-lucide="' + esc(c.icon) + '" class="h-3.5 w-3.5"></i>' + esc(c.name) + '</a>';
      }).join('');
    }

    var bar = document.querySelector('.sticky-cta-bar');
    if (bar) bar.remove();
    document.body.classList.remove('has-sticky-bar');
  }

  function init() {
    var id = qs('id');
    var c = id ? window.RB.category(id) : null;

    if (!id) {
      // No id: show a chooser rather than a hard error.
      var crumb = document.getElementById('cat-crumb');
      if (crumb) crumb.textContent = 'Choose an arena';
      ['category-content', 'category-body', 'scoring', 'cat-faq-section', 'cat-related'].forEach(hide);
      var box = document.getElementById('category-notfound');
      if (box) box.classList.remove('hidden');
      var title = document.getElementById('notfound-title');
      if (title) title.textContent = 'Pick an arena first.';
      var copy = box ? box.querySelector('p') : null;
      if (copy) copy.textContent = 'Every arena has its own rulebook, judging weights and arena spec. Choose one below to see the full details.';
      var links = document.getElementById('notfound-links');
      if (links) {
        links.innerHTML = (DATA.categories || []).map(function (item) {
          return '<a href="/category?id=' + encodeURIComponent(item.id) + '" class="chip">' +
            '<i data-lucide="' + esc(item.icon) + '" class="h-3.5 w-3.5"></i>' + esc(item.name) + '</a>';
        }).join('');
      }
      var bar0 = document.querySelector('.sticky-cta-bar');
      if (bar0) bar0.remove();
      document.body.classList.remove('has-sticky-bar');
      icons();
      return;
    }

    if (!c) {
      notFound();
      icons();
      return;
    }

    show();
    render(c);
    icons();
    if (window.RB.observeReveal) window.RB.observeReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
