/* ==========================================================================
   ROBOCIRCUIT — REGISTRATION
   Six-step form with auto-saved draft, saved team details, manual payment
   (bKash / Nagad / Rocket / bank) + required TrxID, WhatsApp handoff,
   reference ID, local history and a printable confirmation slip with QR.
   No card numbers, PINs or passwords are ever collected.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = window.CONFIG || {};
  var DATA = window.EVENT_DATA || {};
  var esc = window.RB.esc;
  var money = window.RB.money;
  var icons = window.RB.icons;
  var KEYS = CONFIG.storageKeys || { draft: 'rb.draft.v1', team: 'rb.team.v1', history: 'rb.history.v1' };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var DISTRICTS = ['Dhaka', 'Faridpur', 'Gazipur', 'Gopalganj', 'Kishoreganj', 'Madaripur', 'Manikganj', 'Munshiganj', 'Narayanganj', 'Narsingdi', 'Rajbari', 'Shariatpur', 'Tangail', 'Chattogram', 'Bandarban', 'Brahmanbaria', 'Chandpur', "Cox's Bazar", 'Cumilla', 'Feni', 'Khagrachhari', 'Lakshmipur', 'Noakhali', 'Rangamati', 'Sylhet', 'Habiganj', 'Moulvibazar', 'Sunamganj', 'Khulna', 'Bagerhat', 'Chuadanga', 'Jashore', 'Jhenaidah', 'Kushtia', 'Magura', 'Meherpur', 'Narail', 'Satkhira', 'Rajshahi', 'Bogura', 'Chapainawabganj', 'Joypurhat', 'Naogaon', 'Natore', 'Pabna', 'Sirajganj', 'Barishal', 'Barguna', 'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur', 'Rangpur', 'Dinajpur', 'Gaibandha', 'Kurigram', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Thakurgaon', 'Mymensingh', 'Jamalpur', 'Netrokona', 'Sherpur'];
  var SHIRTS = ['S', 'M', 'L', 'XL', 'XXL'];
  var PAY_ICONS = { bkash: 'smartphone', nagad: 'wallet', rocket: 'send', bank: 'building-2' };

  function qs(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (err) { return null; }
  }

  function $(id) { return document.getElementById(id); }

  function pad(n) { return String(n).padStart(2, '0'); }

  function blankState() {
    return {
      step: 1,
      categoryId: '',
      level: '',
      teamName: '',
      institution: '',
      district: '',
      leaderName: '',
      phone: '',
      email: '',
      members: [],
      mentorName: '',
      mentorOrg: '',
      mentorPhone: '',
      projectTitle: '',
      problem: '',
      solution: '',
      components: '',
      video: '',
      paymentMethod: 'bkash',
      trxid: '',
      senderNumber: '',
      agree: false,
      saveDetails: true
    };
  }

  var state = blankState();
  var submitted = false;
  var maxStep = 1;
  var draftTimer = 0;
  var lastMessage = '';
  var savedTeams = [];
  var history = [];
  var currentRecord = null;

  var form = $('reg-form');
  var errorBox = $('reg-error');
  var nextBtn = $('reg-next');
  var backBtn = $('reg-back');

  /* ------------------------------------------------------------- utilities */
  function cat() { return window.RB.category(state.categoryId); }

  function minMembers(c) { return Math.max(1, Number(c.teamMin) - 1); }
  function maxMembers(c) { return Math.max(minMembers(c), Number(c.teamMax) - 1); }

  function phoneDigits(value) {
    var d = String(value || '').replace(/\D/g, '');
    if (d.length === 13 && d.slice(0, 2) === '88') d = d.slice(2);
    if (d.length === 14 && d.slice(0, 3) === '880') d = d.slice(3);
    return d;
  }

  function validPhone(value) {
    return /^01[3-9]\d{8}$/.test(phoneDigits(value));
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
  }

  function validURL(value) {
    return /^https?:\/\/.+\..+/i.test(String(value || '').trim());
  }

  function shortText(value, limit) {
    var text = String(value || '').replace(/\s+/g, ' ').trim();
    if (text.length <= limit) return text;
    return text.slice(0, Math.max(0, limit - 1)).trim() + '…';
  }

  function niceTime(value) {
    var d = value ? new Date(value) : new Date();
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function methodMeta(key) {
    var p = (CONFIG.payment || {})[key];
    return p || { label: key };
  }

  function showError(message, focusTarget) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
    errorBox.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try {
        focusTarget.setAttribute('aria-invalid', 'true');
        focusTarget.focus({ preventScroll: true });
      } catch (err) {}
    }
  }

  function clearErrors() {
    if (!errorBox) return;
    errorBox.textContent = '';
    errorBox.classList.add('hidden');
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
  }

  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        window.RB.toast(ok ? 'Copied' : 'Copy failed — select the text manually');
      } catch (err) {
        window.RB.toast('Copy failed — select the text manually');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        window.RB.toast('Copied');
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  /* -------------------------------------------------------------- districts */
  function initDistricts() {
    var select = $('district');
    if (!select) return;
    DISTRICTS.forEach(function (d) {
      var opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d;
      select.appendChild(opt);
    });
  }

  /* ------------------------------------------------------------- categories */
  function renderCategories() {
    var box = $('category-choices');
    if (!box) return;
    box.innerHTML = (DATA.categories || []).map(function (c) {
      var selected = c.id === state.categoryId;
      return '<button type="button" role="radio" aria-checked="' + selected + '" data-cat="' + esc(c.id) + '" class="choice-card text-left' + (selected ? ' is-selected' : '') + '">' +
        '<span class="choice-check"><i data-lucide="check" class="h-3 w-3"></i></span>' +
        '<span class="flex items-start gap-3">' +
          '<span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-primary"><i data-lucide="' + esc(c.icon) + '" class="h-4 w-4"></i></span>' +
          '<span class="min-w-0 pr-5">' +
            '<span class="block font-display text-[14px] font-semibold leading-tight">' + esc(c.name) + '</span>' +
            '<span class="mt-1 block text-[10.5px] text-muted">Team ' + c.teamMin + '–' + c.teamMax + ' · ' + money(c.fee) + '</span>' +
            '<span class="mt-1 flex flex-wrap gap-1">' + c.level.map(function (l) { return '<span class="tag">' + esc(l) + '</span>'; }).join('') + '</span>' +
          '</span>' +
        '</span>' +
      '</button>';
    }).join('');
    icons();
  }

  function renderLevels() {
    var box = $('level-choices');
    if (!box) return;
    var c = cat();
    if (!c) {
      box.innerHTML = '<p class="text-[12px] text-muted">Select a category first to see the levels.</p>';
      return;
    }
    box.innerHTML = c.level.map(function (level) {
      var selected = level === state.level;
      return '<button type="button" role="radio" aria-checked="' + selected + '" data-level="' + esc(level) + '" class="chip' + (selected ? ' is-active' : '') + '">' +
        '<i data-lucide="graduation-cap" class="h-3.5 w-3.5"></i>' + esc(level) +
      '</button>';
    }).join('');
    icons();
  }

  function renderStep1Summary() {
    var box = $('step1-summary');
    if (!box) return;
    var c = cat();
    if (!c) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    $('step1-name').textContent = c.name + (state.level ? ' · ' + state.level : '');
    $('step1-fee').textContent = money(c.fee);
    $('step1-note').textContent = state.level
      ? c.teamMin + '–' + c.teamMax + ' members. Your fee covers the arena slot, bootcamp, team pack and finals lunch.'
      : 'Choose your level to continue. The fee is ' + money(c.fee) + ' per team.';
  }

  function chooseCategory(id) {
    var c = window.RB.category(id);
    if (!c) return;
    if (state.categoryId !== id) {
      state.categoryId = id;
      if (c.level.indexOf(state.level) === -1) state.level = '';
      ensureMembers();
      renderCategories();
      renderLevels();
      renderMembers();
      renderStep1Summary();
      renderAside();
      updateAsideText();
      scheduleDraft();
      clearErrors();
    }
  }

  function chooseLevel(level) {
    var c = cat();
    if (!c || c.level.indexOf(level) === -1) return;
    state.level = level;
    ensureMembers();
    renderLevels();
    renderStep1Summary();
    renderMembers();
    updateAsideText();
    scheduleDraft();
  }

  /* ---------------------------------------------------------------- members */
  function ensureMembers() {
    var c = cat();
    if (!c) return;
    var min = minMembers(c);
    var max = maxMembers(c);
    while (state.members.length < min) state.members.push({ name: '', classYear: '', phone: '', shirt: '' });
    if (state.members.length > max) state.members = state.members.slice(0, max);
    // If a category grows, do not auto-add beyond the required minimum.
  }

  function levelHint() {
    if (state.level === 'School') return 'Class 8';
    if (state.level === 'College') return 'HSC 1st year';
    if (state.level === 'University') return '2nd year';
    return 'Class / year';
  }

  function renderMembers() {
    var box = $('members-list');
    if (!box) return;
    var c = cat();
    if (!c) {
      box.innerHTML = '<div class="rounded-xl border border-dashed border-line bg-surface/40 p-5 text-center text-[12px] text-muted">Choose a category in step 1 to add team members.</div>';
      updateMemberMeta();
      return;
    }
    ensureMembers();
    box.innerHTML = state.members.map(function (m, i) {
      var removeDisabled = state.members.length <= minMembers(c);
      return '<div class="member-row" data-row="' + i + '">' +
        '<div class="member-head">' +
          '<p class="member-num">Member ' + pad(i + 1) + ' <span class="text-muted/70">· excluding leader</span></p>' +
          '<button type="button" data-remove-member="' + i + '" aria-label="Remove member ' + (i + 1) + '" class="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-35"' + (removeDisabled ? ' disabled' : '') + '>' +
            '<i data-lucide="trash-2" class="h-3.5 w-3.5"></i>' +
          '</button>' +
        '</div>' +
        '<div class="grid gap-3 sm:grid-cols-2">' +
          '<div class="field">' +
            '<label for="m-' + i + '-name">Full name <span class="required">*</span></label>' +
            '<input id="m-' + i + '-name" class="input" type="text" data-mi="' + i + '" data-mf="name" value="' + esc(m.name) + '" placeholder="Full name" maxlength="60">' +
          '</div>' +
          '<div class="field">' +
            '<label for="m-' + i + '-class">Class / year <span class="required">*</span></label>' +
            '<input id="m-' + i + '-class" class="input" type="text" data-mi="' + i + '" data-mf="classYear" value="' + esc(m.classYear) + '" placeholder="' + esc(levelHint()) + '" maxlength="40">' +
          '</div>' +
          '<div class="field">' +
            '<label for="m-' + i + '-phone">Phone <span class="font-normal text-muted">(optional)</span></label>' +
            '<input id="m-' + i + '-phone" class="input" type="tel" inputmode="tel" data-mi="' + i + '" data-mf="phone" value="' + esc(m.phone) + '" placeholder="01712 345 678" maxlength="17">' +
          '</div>' +
          '<div class="field">' +
            '<label for="m-' + i + '-shirt">T-shirt size <span class="required">*</span></label>' +
            '<select id="m-' + i + '-shirt" class="input" data-mi="' + i + '" data-mf="shirt">' +
              '<option value="" disabled' + (m.shirt ? '' : ' selected') + '>Choose size</option>' +
              SHIRTS.map(function (s) { return '<option value="' + s + '"' + (m.shirt === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
    updateMemberMeta();
    icons();
  }

  function updateMemberMeta() {
    var c = cat();
    var min = c ? minMembers(c) : 0;
    var max = c ? maxMembers(c) : 0;
    var range = $('member-range');
    var teamRange = $('team-range');
    var count = $('member-count');
    var add = $('add-member');
    if (range) range.textContent = min + '–' + max;
    if (teamRange && c) teamRange.textContent = c.teamMin + '–' + c.teamMax;
    if (count) count.textContent = state.members.length + ' of ' + max + ' added';
    if (add) {
      add.disabled = !c || state.members.length >= max;
      add.classList.toggle('opacity-50', add.disabled);
    }
  }

  function updateMember(el) {
    var i = Number(el.getAttribute('data-mi'));
    var field = el.getAttribute('data-mf');
    if (!state.members[i]) return;
    state.members[i][field] = el.value;
    if (el.hasAttribute('aria-invalid')) el.removeAttribute('aria-invalid');
  }

  /* ---------------------------------------------------------------- payment */
  function renderPayments() {
    var box = $('payment-options');
    if (!box) return;
    box.innerHTML = ['bkash', 'nagad', 'rocket', 'bank'].map(function (key) {
      var p = (CONFIG.payment || {})[key];
      if (!p) return '';
      var picked = state.paymentMethod === key;
      var sub = key === 'bank' ? (p.bank || 'Bank transfer') : (p.type || 'Personal') + ' · ' + (p.number || '');
      return '<label class="pay-option' + (picked ? ' is-picked' : '') + '">' +
        '<input type="radio" name="payment" value="' + esc(key) + '"' + (picked ? ' checked' : '') + '>' +
        '<span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface text-primary"><i data-lucide="' + (PAY_ICONS[key] || 'wallet') + '" class="h-4 w-4"></i></span>' +
        '<span class="min-w-0"><span class="block text-[12.5px] font-semibold">' + esc(p.label || key) + '</span><span class="mt-0.5 block truncate text-[10.5px] text-muted">' + esc(sub) + '</span></span>' +
      '</label>';
    }).join('');
    icons();
  }

  function renderPaymentDetails() {
    var box = $('payment-details');
    if (!box) return;
    var key = state.paymentMethod || 'bkash';
    var p = (CONFIG.payment || {})[key];

    if (!p) {
      box.innerHTML = '<p class="text-[12px] text-muted">Choose a payment method to see the account details.</p>';
      return;
    }

    if (key === 'bank') {
      box.innerHTML = '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div><p class="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Bank transfer</p>' +
          '<p class="mt-1 font-display text-[15px] font-semibold">' + esc(p.bank || 'Bank') + ' · ' + esc(p.branch || '') + '</p></div>' +
          '<span class="tag">Bank</span>' +
        '</div>' +
        '<dl class="mt-3 space-y-1.5 text-[12px]">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><dt class="text-muted">Account name</dt><dd class="font-medium">' + esc(p.accountName || '') + '</dd></div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><dt class="text-muted">Account number</dt><dd class="flex items-center gap-2"><b class="mono">' + esc(p.accountNumber || '') + '</b><button type="button" class="copy-btn" data-copy="' + esc(p.accountNumber || '') + '">Copy</button></dd></div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><dt class="text-muted">Routing number</dt><dd class="flex items-center gap-2"><b class="mono">' + esc(p.routing || '') + '</b><button type="button" class="copy-btn" data-copy="' + esc(p.routing || '') + '">Copy</button></dd></div>' +
        '</dl>' +
        '<p class="mt-3 text-[11px] leading-relaxed text-muted">' + esc(p.note || '') + '</p>';
    } else {
      box.innerHTML = '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div><p class="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Send money to</p>' +
          '<p class="mt-1 font-display text-[15px] font-semibold">' + esc(p.label || key) + ' <span class="text-[11px] font-normal text-muted">(' + esc(p.type || 'Personal') + ')</span></p></div>' +
          '<span class="tag">Manual</span>' +
        '</div>' +
        '<div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2">' +
          '<b class="mono text-[17px] tracking-[0.04em]">' + esc(p.number || '') + '</b>' +
          '<button type="button" class="copy-btn" data-copy="' + esc(p.number || '') + '">Copy number</button>' +
        '</div>' +
        '<p class="mt-3 text-[11px] leading-relaxed text-muted">' + esc(p.note || '') + '</p>';
    }
    box.innerHTML += '<p class="mt-3 flex items-start gap-2 border-t border-line pt-3 text-[11px] leading-relaxed text-muted"><i data-lucide="info" class="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"></i>After paying, copy the TrxID from the confirmation SMS and enter it below. We never ask for your PIN.</p>';
    icons();
  }

  function choosePayment(key) {
    state.paymentMethod = key;
    document.querySelectorAll('#payment-options .pay-option').forEach(function (label) {
      var input = label.querySelector('input');
      label.classList.toggle('is-picked', !!(input && input.value === key));
      if (input) input.checked = input.value === key;
    });
    renderPaymentDetails();
    updateAsideText();
    scheduleDraft();
  }

  /* ------------------------------------------------------------- saved teams */
  function loadSavedTeams() {
    var stored = window.RB.read(KEYS.team, []);
    if (!Array.isArray(stored)) stored = [];
    savedTeams = stored.filter(function (t) {
      return t && typeof t === 'object' && (t.teamName || t.phone);
    }).slice(0, CONFIG.maxSavedTeams || 3);
  }

  function renderSavedTeams() {
    var wrap = $('saved-team-wrap');
    var box = $('saved-team-list');
    if (!wrap || !box) return;
    if (!savedTeams.length) {
      wrap.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    wrap.classList.remove('hidden');
    box.innerHTML = savedTeams.map(function (t, i) {
      return '<div class="group relative">' +
        '<button type="button" data-use-team="' + i + '" class="w-full rounded-lg border border-line bg-surface p-3 pr-9 text-left transition hover:border-primary">' +
          '<span class="block truncate text-[12px] font-semibold">' + esc(t.teamName || 'Saved team') + '</span>' +
          '<span class="mt-0.5 block truncate text-[10.5px] text-muted">' + esc(t.institution || '') + (t.district ? ' · ' + esc(t.district) : '') + '</span>' +
          '<span class="mt-1 block text-[10.5px] text-muted">' + esc(t.leaderName || '') + ' · ' + esc(t.phone || '') + '</span>' +
        '</button>' +
        '<button type="button" data-drop-team="' + i + '" aria-label="Remove saved team" class="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded text-muted opacity-0 transition hover:bg-bg hover:text-danger group-hover:opacity-100 focus-visible:opacity-100"><i data-lucide="x" class="h-3 w-3"></i></button>' +
      '</div>';
    }).join('');
    icons();
  }

  function applySavedTeam(record) {
    ['teamName', 'institution', 'district', 'leaderName', 'phone', 'email', 'mentorName', 'mentorOrg', 'mentorPhone'].forEach(function (key) {
      if (record[key]) state[key] = record[key];
    });
    syncFields();
    updateAsideText();
    scheduleDraft();
    window.RB.toast('Saved team details filled');
    var nameInput = $('team-name');
    if (nameInput) nameInput.focus({ preventScroll: true });
  }

  function saveTeamProfile() {
    var record = {};
    ['teamName', 'institution', 'district', 'leaderName', 'phone', 'email', 'mentorName', 'mentorOrg', 'mentorPhone'].forEach(function (key) {
      record[key] = state[key];
    });
    var key = ((record.phone || '') + '|' + (record.teamName || '')).toLowerCase();
    savedTeams = savedTeams.filter(function (t) {
      return ((t.phone || '') + '|' + (t.teamName || '')).toLowerCase() !== key;
    });
    savedTeams.unshift(record);
    savedTeams = savedTeams.slice(0, CONFIG.maxSavedTeams || 3);
    window.RB.write(KEYS.team, savedTeams);
    renderSavedTeams();
  }

  function clearSavedTeams() {
    savedTeams = [];
    try { localStorage.removeItem(KEYS.team); } catch (err) {}
    renderSavedTeams();
    window.RB.toast('Saved details cleared');
  }

  /* ------------------------------------------------------------------ draft */
  function scheduleDraft() {
    if (submitted) return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraftNow, 450);
  }

  function saveDraftNow() {
    if (submitted) return;
    window.RB.write(KEYS.draft, {
      savedAt: new Date().toISOString(),
      step: state.step,
      data: state
    });
  }

  function clearDraft() {
    try { localStorage.removeItem(KEYS.draft); } catch (err) {}
    var banner = $('draft-banner');
    if (banner) banner.classList.add('hidden');
  }

  function normalizeState(data) {
    var clean = blankState();
    if (!data || typeof data !== 'object') return clean;
    Object.keys(clean).forEach(function (key) {
      if (key === 'members' || key === 'agree') return;
      if (typeof clean[key] === 'boolean') {
        if (typeof data[key] === 'boolean') clean[key] = data[key];
      } else if (typeof data[key] === 'string' || typeof data[key] === 'number') {
        clean[key] = data[key];
      }
    });
    if (Array.isArray(data.members)) {
      clean.members = data.members.filter(function (m) { return m && typeof m === 'object'; }).map(function (m) {
        return {
          name: typeof m.name === 'string' ? m.name : '',
          classYear: typeof m.classYear === 'string' ? m.classYear : '',
          phone: typeof m.phone === 'string' ? m.phone : '',
          shirt: typeof m.shirt === 'string' ? m.shirt : ''
        };
      });
    }
    clean.agree = false;

    var c = window.RB.category(clean.categoryId);
    if (!c) {
      clean.categoryId = '';
      clean.level = '';
      clean.members = [];
    } else if (c.level.indexOf(clean.level) === -1) {
      clean.level = '';
    }
    clean.step = Math.min(6, Math.max(1, Number(clean.step) || 1));
    if (!clean.categoryId) clean.step = 1;
    return clean;
  }

  function restoreDraft() {
    var draft = window.RB.read(KEYS.draft, null);
    if (!draft || !draft.data || !draft.savedAt) return false;
    var restored = normalizeState(draft.data);
    if (!restored.categoryId && !restored.teamName) return false;
    state = restored;
    maxStep = state.step;
    var banner = $('draft-banner');
    var time = $('draft-time');
    if (banner) banner.classList.remove('hidden');
    if (time) time.textContent = niceTime(draft.savedAt);
    return true;
  }

  /* ----------------------------------------------------------- form sync/render */
  function syncFields() {
    form.querySelectorAll('[data-field]').forEach(function (el) {
      var key = el.getAttribute('data-field');
      if (el.type === 'checkbox') el.checked = !!state[key];
      else el.value = state[key] == null ? '' : state[key];
    });
    var counter = $('solution-count');
    if (counter) counter.textContent = (state.solution || '').length + ' / ' + (CONFIG.abstractLimit || 600);
  }

  function updateAsideText() {
    var c = cat();
    var feeEl = $('aside-fee');
    var teamEl = $('aside-team');
    var membersEl = $('aside-members');
    var trxEl = $('aside-trx');
    var levelEl = $('aside-level');
    var statusEl = $('aside-status');
    if (feeEl) feeEl.textContent = money(c ? c.fee : 0);
    var payFee = $('pay-fee');
    var payCat = $('pay-category');
    if (payFee) payFee.textContent = money(c ? c.fee : 0);
    if (payCat) payCat.textContent = c ? c.name + (state.level ? ' · ' + state.level : '') : 'Select a category in step 1';
    if (teamEl) teamEl.textContent = state.teamName || '—';
    if (membersEl) membersEl.textContent = c ? (1 + state.members.length) + ' people' : '—';
    if (trxEl) trxEl.textContent = state.trxid ? state.trxid : 'Pending';
    if (levelEl) levelEl.textContent = state.level || (c ? 'Choose a level' : 'Choose a category');
    if (statusEl) {
      var label = state.agree ? 'Ready' : (c ? 'In progress' : 'Draft');
      statusEl.textContent = label;
      statusEl.className = 'tag' + (state.agree ? ' tag-signal' : (c ? ' tag-accent' : ''));
    }
  }

  function renderAside() {
    var c = cat();
    var icon = $('aside-icon');
    var name = $('aside-category');
    if (name) name.textContent = c ? c.name : 'No arena selected';
    if (icon) {
      icon.innerHTML = '<i data-lucide="' + esc(c ? c.icon : 'layout-grid') + '" class="h-4 w-4"></i>';
      icons();
    }
    updateAsideText();
  }

  function summarizeMembers() {
    return state.members.map(function (m, i) {
      return (i + 1) + '. ' + esc(m.name || 'Unnamed') + ' (' + esc(m.classYear || '—') + ', ' + esc(m.shirt || '—') + ')';
    }).join('<br>');
  }

  function renderReview() {
    var box = $('review-summary');
    if (!box) return;
    var c = cat();
    var method = methodMeta(state.paymentMethod);

    function block(title, rows, goto) {
      return '<div class="review-block">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">' + esc(title) + '</p>' +
          '<button type="button" data-goto="' + goto + '" class="text-[10.5px] font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:text-accent">Edit</button>' +
        '</div>' +
        '<dl class="mt-2">' + rows.map(function (row) {
          return '<div class="review-row"><dt>' + esc(row[0]) + '</dt><dd>' + row[1] + '</dd></div>';
        }).join('') + '</dl>' +
      '</div>';
    }

    box.innerHTML = [
      block('Arena', [
        ['Category', esc(c ? c.name : '—')],
        ['Level', esc(state.level || '—')],
        ['Fee', c ? money(c.fee) : '—']
      ], 1),
      block('Team', [
        ['Team name', esc(state.teamName || '—')],
        ['Institution', esc(state.institution || '—')],
        ['District', esc(state.district || '—')],
        ['Leader', esc(state.leaderName || '—')],
        ['Phone', esc(state.phone || '—')],
        ['Email', esc(state.email || '—')]
      ], 2),
      block('Members', [
        ['Total with leader', c ? (1 + state.members.length) + ' people' : '—'],
        ['Members', summarizeMembers() || '—']
      ], 3),
      block('Mentor & project', [
        ['Mentor', esc(state.mentorName || '—') + (state.mentorOrg ? ' · ' + esc(state.mentorOrg) : '')],
        ['Project', esc(state.projectTitle || '—')],
        ['Problem', esc(shortText(state.problem, 150) || '—')],
        ['Solution', esc(shortText(state.solution, 180) || '—')],
        ['Components', esc(state.components || '—')],
        ['Video', state.video && validURL(state.video) ? '<a href="' + esc(state.video) + '" target="_blank" rel="noopener" class="link-underline text-primary">Open link</a>' : (state.video ? esc(state.video) : '—')]
      ], 4),
      block('Payment', [
        ['Method', esc(method.label || state.paymentMethod || '—')],
        ['TrxID', '<span class="mono">' + esc(state.trxid || '—') + '</span>'],
        ['Sender', esc(state.senderNumber || '—')]
      ], 5)
    ].join('');
    icons();
  }

  /* --------------------------------------------------------------- navigation */
  function goStep(n, opts) {
    opts = opts || {};
    n = Math.max(1, Math.min(6, Number(n) || 1));
    if (n > state.step && !opts.skipValidate) {
      if (!validateStep(state.step)) return;
    }
    state.step = n;
    maxStep = Math.max(maxStep, n);

    document.querySelectorAll('.form-step').forEach(function (step) {
      step.classList.toggle('is-active', step.id === 'step-' + n);
    });

    document.querySelectorAll('#stepper .step-dot').forEach(function (dot) {
      var step = Number(dot.getAttribute('data-step'));
      dot.classList.toggle('is-current', step === n);
      dot.classList.toggle('is-done', step < n);
      dot.disabled = step > maxStep;
      if (step === n) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });

    var bar = $('step-bar');
    if (bar) bar.style.width = ((n - 1) / 5) * 100 + '%';
    var label = $('step-label');
    if (label) label.textContent = 'Step ' + n + ' of 6';

    if (backBtn) backBtn.disabled = n === 1;
    if (nextBtn) {
      if (n === 6) {
        nextBtn.innerHTML = '<i data-lucide="send" class="h-4 w-4"></i> Submit &amp; open WhatsApp';
      } else {
        nextBtn.innerHTML = 'Continue <i data-lucide="arrow-right" class="h-4 w-4"></i>';
      }
    }

    if (n === 1) { renderCategories(); renderLevels(); renderStep1Summary(); }
    if (n === 3) renderMembers();
    if (n === 5) { renderPayments(); renderPaymentDetails(); }
    if (n === 6) renderReview();

    clearErrors();
    updateAsideText();
    scheduleDraft();
    icons();

    if (!opts.silent) {
      var panel = $('reg-panel');
      if (panel) {
        var top = panel.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: top, behavior: (reduceMotion.matches || opts.instant) ? 'auto' : 'smooth' });
      }
      var heading = document.querySelector('#step-' + n + ' h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        try { heading.focus({ preventScroll: true }); } catch (err) {}
      }
    }
  }

  /* --------------------------------------------------------------- validation */
  function validateStep(step) {
    clearErrors();
    var c = cat();

    if (step === 1) {
      if (!c) {
        showError('Choose a category to continue.', document.querySelector('[data-cat]'));
        return false;
      }
      if (!state.level) {
        showError('Choose your education level to continue.', document.querySelector('[data-level]'));
        return false;
      }
      return true;
    }

    if (step === 2) {
      if (!state.teamName.trim()) { showError('Please add your team name.', $('team-name')); return false; }
      if (!state.institution.trim()) { showError('Please add your institution.', $('institution')); return false; }
      if (!state.district) { showError('Please choose your district.', $('district')); return false; }
      if (!state.leaderName.trim()) { showError('Please add the team leader name.', $('leader-name')); return false; }
      if (!validPhone(state.phone)) { showError('Please add a valid Bangladeshi mobile number for the leader, for example 01712345678.', $('phone')); return false; }
      if (!validEmail(state.email)) { showError('Please add a valid email address for the team leader.', $('email')); return false; }
      return true;
    }

    if (step === 3) {
      if (!c) return true;
      var min = minMembers(c);
      var max = maxMembers(c);
      if (state.members.length < min) {
        showError('Add at least ' + min + ' member' + (min > 1 ? 's' : '') + '. The team leader is counted separately.', $('add-member'));
        return false;
      }
      if (state.members.length > max) {
        showError('A ' + c.name + ' team can have at most ' + max + ' additional member' + (max > 1 ? 's' : '') + '.', $('members-list'));
        return false;
      }
      for (var i = 0; i < state.members.length; i++) {
        var m = state.members[i];
        if (!m.name.trim()) { showError('Add the name for member ' + (i + 1) + '.', $('m-' + i + '-name')); return false; }
        if (!m.classYear.trim()) { showError('Add the class or year for member ' + (i + 1) + '.', $('m-' + i + '-class')); return false; }
        if (m.phone && !validPhone(m.phone)) { showError('The phone for member ' + (i + 1) + ' is not valid. Leave it empty if you do not have one.', $('m-' + i + '-phone')); return false; }
        if (!m.shirt) { showError('Choose a T-shirt size for member ' + (i + 1) + '.', $('m-' + i + '-shirt')); return false; }
      }
      return true;
    }

    if (step === 4) {
      if (!state.projectTitle.trim()) { showError('Add your project title.', $('project-title')); return false; }
      if (!state.problem.trim()) { showError('Describe the problem your project solves.', $('problem')); return false; }
      if (!state.solution.trim()) { showError('Add your project abstract or solution.', $('solution')); return false; }
      if (state.solution.length > (CONFIG.abstractLimit || 600)) { showError('Keep the abstract under ' + (CONFIG.abstractLimit || 600) + ' characters.', $('solution')); return false; }
      if (!state.components.trim()) { showError('List the main components.', $('components')); return false; }
      if (state.video && !validURL(state.video)) { showError('The demo video link must start with http:// or https://.', $('video')); return false; }
      return true;
    }

    if (step === 5) {
      if (!CONFIG.payment || !CONFIG.payment[state.paymentMethod]) { showError('Choose a payment method.', document.querySelector('#payment-options input')); return false; }
      if (!state.trxid.trim()) { showError('Enter the transaction ID (TrxID) from your payment confirmation.', $('trxid')); return false; }
      if (state.trxid.trim().length < 6) { showError('The TrxID looks too short. Copy the full ID from the confirmation SMS.', $('trxid')); return false; }
      if (state.senderNumber && !validPhone(state.senderNumber)) { showError('The sender number is not valid. Leave it empty or use an 11-digit mobile number.', $('sender-number')); return false; }
      return true;
    }

    if (step === 6) {
      if (!state.agree) { showError('Please confirm that the details are correct and agree to the terms.', $('agree')); return false; }
      return true;
    }

    return true;
  }

  function validateAll() {
    for (var i = 1; i <= 6; i++) {
      if (!validateStep(i)) {
        if (state.step !== i) goStep(i, { skipValidate: true, instant: true });
        return false;
      }
    }
    return true;
  }

  /* ---------------------------------------------------------------- messages */
  function makeRef() {
    var d = new Date();
    var ymd = String(d.getFullYear()).slice(-2) + pad(d.getMonth() + 1) + pad(d.getDate());
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var suffix = '';
    for (var i = 0; i < 4; i++) suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    return (CONFIG.refPrefix || 'RB') + '-' + ymd + '-' + suffix;
  }

  function buildRecord(ref) {
    var c = cat();
    var method = methodMeta(state.paymentMethod);
    return {
      ref: ref,
      at: new Date().toISOString(),
      categoryId: c ? c.id : '',
      category: c ? c.name : '',
      level: state.level,
      teamName: state.teamName.trim(),
      institution: state.institution.trim(),
      district: state.district,
      leaderName: state.leaderName.trim(),
      phone: state.phone.trim(),
      email: state.email.trim(),
      members: state.members.map(function (m) {
        return { name: m.name.trim(), classYear: m.classYear.trim(), phone: m.phone.trim(), shirt: m.shirt };
      }),
      mentorName: state.mentorName.trim(),
      mentorOrg: state.mentorOrg.trim(),
      mentorPhone: state.mentorPhone.trim(),
      projectTitle: state.projectTitle.trim(),
      problem: state.problem.trim(),
      solution: state.solution.trim(),
      components: state.components.trim(),
      video: state.video.trim(),
      paymentMethod: state.paymentMethod,
      method: method.label || state.paymentMethod,
      trxid: state.trxid.trim().toUpperCase(),
      senderNumber: state.senderNumber.trim(),
      fee: c ? c.fee : 0
    };
  }

  function buildMessage(record) {
    var catName = record.category + (record.level ? ' (' + record.level + ')' : '');
    var lines = [];
    lines.push('🤖 TEAM REGISTRATION — Ref: ' + record.ref);
    lines.push('Event: ' + (CONFIG.eventName || 'RoboCircuit 2026'));
    lines.push('');
    lines.push('🏷️ Category: ' + catName);
    lines.push('👥 Team: ' + record.teamName + ' — ' + record.institution + ', ' + record.district);
    lines.push('👤 Leader: ' + record.leaderName + ' · 📞 ' + record.phone + ' · ✉️ ' + record.email);
    lines.push('🧑‍🤝‍🧑 Members:');
    record.members.forEach(function (m, i) {
      lines.push((i + 1) + '. ' + m.name + ' (' + m.classYear + ', ' + m.shirt + ')');
    });
    if (record.mentorName) {
      lines.push('🧑‍🏫 Mentor: ' + record.mentorName + (record.mentorOrg ? ' — ' + record.mentorOrg : '') + (record.mentorPhone ? ' · 📞 ' + record.mentorPhone : ''));
    }
    lines.push('💡 Project: ' + record.projectTitle + ' — ' + shortText(record.solution, 170));
    if (record.video) lines.push('🎬 Demo: ' + record.video);
    lines.push('💰 Fee: ' + money(record.fee) + ' · ' + record.method + ' · TrxID: ' + record.trxid);
    if (record.senderNumber) lines.push('📱 Paid from: ' + record.senderNumber);
    lines.push('Time: ' + niceTime(record.at));
    var text = lines.join('\n');
    if (text.length > 1800) text = text.slice(0, 1780).trim() + '\n… (shortened)';
    return text;
  }

  /* ----------------------------------------------------------------- history */
  function loadHistory() {
    var stored = window.RB.read(KEYS.history, []);
    history = Array.isArray(stored) ? stored.filter(function (h) { return h && h.ref; }).slice(0, CONFIG.maxHistory || 20) : [];
  }

  function renderHistory() {
    var panel = $('history-panel');
    var list = $('history-list');
    if (!panel || !list) return;
    if (!history.length) {
      panel.classList.add('hidden');
      list.innerHTML = '';
      return;
    }
    panel.classList.remove('hidden');
    list.innerHTML = history.slice(0, 3).map(function (h) {
      return '<div class="rounded-lg border border-line bg-surface/60 p-2.5">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<p class="mono text-[10.5px] font-semibold text-primary">' + esc(h.ref) + '</p>' +
          '<span class="mono text-[9px] text-muted">' + esc(niceTime(h.at).split(',')[0]) + '</span>' +
        '</div>' +
        '<p class="mt-0.5 truncate text-[11px] font-medium">' + esc(h.teamName || '') + '</p>' +
        '<p class="truncate text-[10px] text-muted">' + esc(h.category || '') + (h.level ? ' · ' + esc(h.level) : '') + '</p>' +
      '</div>';
    }).join('');
  }

  function addHistory(record) {
    history.unshift(record);
    history = history.slice(0, CONFIG.maxHistory || 20);
    window.RB.write(KEYS.history, history);
    renderHistory();
  }

  /* -------------------------------------------------------------------- QR */
  function makeQR(ref) {
    var box = $('slip-qr');
    if (!box) return;
    box.innerHTML = '';
    if (window.QRCode) {
      try {
        new window.QRCode(box, {
          text: ref,
          width: 96,
          height: 96,
          colorDark: '#071021',
          colorLight: '#ffffff',
          correctLevel: window.QRCode.CorrectLevel.M
        });
        return;
      } catch (err) {}
    }
    box.innerHTML = '<div style="width:96px;height:96px;border:1px solid #071021;display:flex;align-items:center;justify-content:center;font-family:monospace;font-size:9px;text-align:center;padding:5px">' + esc(ref) + '</div>';
  }

  /* ------------------------------------------------------------------- slip */
  function fillSlip(record) {
    function set(id, value) {
      var el = $(id);
      if (el) el.textContent = value == null || value === '' ? '—' : value;
    }
    set('slip-team', record.teamName);
    set('slip-category', record.category + (record.level ? ' · ' + record.level : ''));
    set('slip-ref', record.ref);
    set('slip-institution', record.institution);
    set('slip-district', record.district);
    set('slip-leader', record.leaderName);
    set('slip-contact', record.phone + ' · ' + record.email);
    var members = $('slip-members');
    if (members) {
      members.innerHTML = record.members.map(function (m) {
        return esc(m.name) + ' (' + esc(m.classYear) + ', ' + esc(m.shirt) + ')';
      }).join('<br>');
    }
    set('slip-mentor', record.mentorName ? record.mentorName + (record.mentorOrg ? ' · ' + record.mentorOrg : '') + (record.mentorPhone ? ' · ' + record.mentorPhone : '') : '—');
    set('slip-project', record.projectTitle + ' — ' + shortText(record.solution, 170));
    set('slip-fee', money(record.fee) + ' · ' + record.method);
    set('slip-payment', 'TrxID ' + record.trxid + (record.senderNumber ? ' · from ' + record.senderNumber : ''));
    set('slip-time', niceTime(record.at));
    makeQR(record.ref);
  }

  /* ---------------------------------------------------------------- success */
  function showSuccess(record, url) {
    submitted = true;
    currentRecord = record;
    lastMessage = url;

    $('reg-form').classList.add('hidden');
    $('reg-stepper-wrap').classList.add('hidden');
    $('reg-success').classList.remove('hidden');
    $('draft-banner').classList.add('hidden');

    var ref = $('success-ref');
    var inline = $('success-ref-inline');
    if (ref) ref.textContent = record.ref;
    if (inline) inline.textContent = record.ref;
    var team = $('success-team');
    if (team) team.textContent = record.teamName + ' · ' + record.institution;
    var catEl = $('success-category');
    if (catEl) catEl.textContent = record.category + (record.level ? ' · ' + record.level : '');
    var feeEl = $('success-fee');
    if (feeEl) feeEl.textContent = money(record.fee) + ' · ' + record.method + ' · TrxID ' + record.trxid;
    var wa = $('success-wa');
    if (wa) wa.setAttribute('href', url);

    fillSlip(record);
    var status = $('aside-status');
    if (status) { status.textContent = 'Submitted'; status.className = 'tag tag-signal'; }

    document.title = 'Registration received — ' + record.ref + ' · RoboCircuit 2026';
    icons();

    var panel = $('reg-panel');
    if (panel) {
      var top = panel.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
    setTimeout(function () {
      var focusTarget = $('success-wa');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, 350);
  }

  function submitForm() {
    if (!validateAll()) return;
    var ref = makeRef();
    var record = buildRecord(ref);
    var message = buildMessage(record);
    var url = window.RB.whatsapp(message);

    addHistory(record);
    if (state.saveDetails) saveTeamProfile();
    else {
      // Still keep the profile if the user has saved it before.
    }
    clearDraft();

    showSuccess(record, url);

    var win = null;
    try { win = window.open(url, '_blank'); } catch (err) {}
    if (win) {
      try { win.opener = null; } catch (err) {}
    }
    window.RB.toast(win ? 'WhatsApp opened with your registration' : 'Registration ready. Tap Open WhatsApp again.');
  }

  /* ----------------------------------------------------------------- events */
  function handleField(el) {
    var key = el.getAttribute('data-field');
    if (!key) return;
    if (el.type === 'checkbox') state[key] = el.checked;
    else if (key === 'trxid') state.trxid = el.value.trim().toUpperCase();
    else state[key] = el.value;

    if (el.hasAttribute('aria-invalid')) el.removeAttribute('aria-invalid');
    if (key === 'solution') {
      var counter = $('solution-count');
      if (counter) counter.textContent = el.value.length + ' / ' + (CONFIG.abstractLimit || 600);
    }
    if (key === 'agree') updateAsideText();
    scheduleDraft();
    updateAsideText();
  }

  function bindEvents() {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submitForm();
    });

    form.addEventListener('input', function (e) {
      var el = e.target;
      if (el.matches('[data-field]')) handleField(el);
      else if (el.matches('[data-mi]')) updateMember(el);
      scheduleDraft();
      updateAsideText();
    });

    form.addEventListener('change', function (e) {
      var el = e.target;
      if (el.matches('[data-field]')) handleField(el);
      else if (el.matches('[data-mi]')) updateMember(el);
      scheduleDraft();
      updateAsideText();
    });

    document.addEventListener('click', function (e) {
      var catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        chooseCategory(catBtn.getAttribute('data-cat'));
        return;
      }
      var levelBtn = e.target.closest('[data-level]');
      if (levelBtn) {
        chooseLevel(levelBtn.getAttribute('data-level'));
        return;
      }
      var remove = e.target.closest('[data-remove-member]');
      if (remove) {
        var i = Number(remove.getAttribute('data-remove-member'));
        var c = cat();
        if (c && state.members.length > minMembers(c)) {
          state.members.splice(i, 1);
          renderMembers();
          updateAsideText();
          scheduleDraft();
        }
        return;
      }
      var add = e.target.closest('#add-member');
      if (add) {
        var category = cat();
        if (!category) { window.RB.toast('Choose a category first'); return; }
        if (state.members.length >= maxMembers(category)) { window.RB.toast('Maximum team size reached'); return; }
        state.members.push({ name: '', classYear: '', phone: '', shirt: '' });
        renderMembers();
        updateAsideText();
        scheduleDraft();
        var lastInput = document.querySelector('#members-list [data-row="' + (state.members.length - 1) + '"] input');
        if (lastInput) lastInput.focus();
        return;
      }
      var useTeam = e.target.closest('[data-use-team]');
      if (useTeam) {
        var saved = savedTeams[Number(useTeam.getAttribute('data-use-team'))];
        if (saved) applySavedTeam(saved);
        return;
      }
      var dropTeam = e.target.closest('[data-drop-team]');
      if (dropTeam) {
        var index = Number(dropTeam.getAttribute('data-drop-team'));
        savedTeams = savedTeams.filter(function (_, i2) { return i2 !== index; });
        window.RB.write(KEYS.team, savedTeams);
        renderSavedTeams();
        window.RB.toast('Saved team removed');
        return;
      }
      if (e.target.closest('#clear-saved')) {
        clearSavedTeams();
        return;
      }
      var goto = e.target.closest('[data-goto]');
      if (goto) {
        goStep(Number(goto.getAttribute('data-goto')), { skipValidate: true });
        return;
      }
      var copy = e.target.closest('[data-copy]');
      if (copy) {
        copyText(copy.getAttribute('data-copy'));
        return;
      }
      if (e.target.closest('#copy-ref')) {
        copyText(currentRecord ? currentRecord.ref : ($('success-ref') ? $('success-ref').textContent : ''));
        return;
      }
      if (e.target.closest('#print-slip')) {
        if (currentRecord) fillSlip(currentRecord);
        setTimeout(function () { window.print(); }, 120);
        return;
      }
      if (e.target.closest('#draft-fresh')) {
        clearDraft();
        state = blankState();
        maxStep = 1;
        form.reset();
        syncFields();
        renderCategories();
        renderLevels();
        renderMembers();
        renderPayments();
        renderPaymentDetails();
        renderStep1Summary();
        renderAside();
        goStep(1, { skipValidate: true, instant: true });
        window.RB.toast('Started fresh');
        return;
      }
      if (e.target.closest('#draft-dismiss')) {
        var banner = $('draft-banner');
        if (banner) banner.classList.add('hidden');
        return;
      }
      if (e.target.closest('#clear-history')) {
        history = [];
        try { localStorage.removeItem(KEYS.history); } catch (err) {}
        renderHistory();
        window.RB.toast('History cleared');
        return;
      }
    });

    $('payment-options').addEventListener('change', function (e) {
      if (e.target.name === 'payment') choosePayment(e.target.value);
    });

    nextBtn.addEventListener('click', function () {
      if (state.step < 6) {
        if (validateStep(state.step)) goStep(state.step + 1);
      } else {
        submitForm();
      }
    });

    backBtn.addEventListener('click', function () {
      if (state.step > 1) goStep(state.step - 1, { skipValidate: true });
    });

    $('stepper').addEventListener('click', function (e) {
      var dot = e.target.closest('[data-step]');
      if (!dot || dot.disabled) return;
      var step = Number(dot.getAttribute('data-step'));
      if (step === state.step) return;
      goStep(step, { skipValidate: step <= maxStep });
    });

    form.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.shiftKey) return;
      var el = e.target;
      if (el.tagName === 'TEXTAREA' || el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'BUTTON') return;
      e.preventDefault();
      if (nextBtn) nextBtn.click();
    });

    window.addEventListener('beforeunload', saveDraftNow);
    window.addEventListener('pagehide', saveDraftNow);
  }

  /* -------------------------------------------------------------------- init */
  function init() {
    if (!form) return;
    window.RB.initTilt();
    initDistricts();
    loadSavedTeams();
    loadHistory();
    renderHistory();

    var initialId = qs('category');
    var restored = restoreDraft();

    if (!restored) {
      if (initialId && window.RB.category(initialId)) {
        state.categoryId = initialId;
        var c = cat();
        if (c) {
          ensureMembers();
          state.paymentMethod = 'bkash';
        }
      } else if (savedTeams.length) {
        var latest = savedTeams[0];
        ['teamName', 'institution', 'district', 'leaderName', 'phone', 'email', 'mentorName', 'mentorOrg', 'mentorPhone'].forEach(function (key) {
          if (latest[key]) state[key] = latest[key];
        });
      }
    }

    if (window.RB.isClosed()) {
      $('reg-panel').classList.add('hidden');
      $('reg-closed').classList.remove('hidden');
      icons();
      return;
    }

    bindEvents();
    syncFields();
    renderCategories();
    renderLevels();
    renderMembers();
    renderPayments();
    renderPaymentDetails();
    renderSavedTeams();
    renderStep1Summary();
    renderAside();
    goStep(state.step, { skipValidate: true, silent: true });
    icons();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
