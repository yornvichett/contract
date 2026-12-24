(() => {
  'use strict';

  const STORAGE_KEY = 'a-little-promise-v1';
  const $ = (selector) => document.querySelector(selector);
  const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const defaults = () => ({ first: 'Me', second: 'You', start: localDate(), note: 'Of all the people I could have met, I’m really glad it was you.', signatures: null });
  let toastTimer;
  let storageAvailable = true;

  function parseDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split('-').map(Number);
    if (year < 1900 || year > 9994) return null;
    const date = new Date(year, month - 1, day, 12);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }

  function fiveYearsLater(date) {
    const result = new Date(date);
    const originalMonth = result.getMonth();
    result.setFullYear(result.getFullYear() + 5);
    // A February 29 anniversary falls on February 28 in a non-leap year.
    if (result.getMonth() !== originalMonth) result.setDate(0);
    return result;
  }

  const formatDate = (date) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  const cleanText = (value, max, fallback) => typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : fallback;

  function normalize(value) {
    const base = defaults();
    if (!value || typeof value !== 'object') return base;
    base.first = cleanText(value.first, 40, base.first);
    base.second = cleanText(value.second, 40, base.second);
    base.note = cleanText(value.note, 400, base.note);
    base.start = parseDate(value.start) ? value.start : base.start;
    const sig = value.signatures;
    if (sig && typeof sig.first === 'string' && sig.first.trim() && typeof sig.second === 'string' && sig.second.trim() && typeof sig.signedAt === 'string' && Number.isFinite(Date.parse(sig.signedAt))) {
      base.signatures = { first: sig.first.trim().slice(0, 60), second: sig.second.trim().slice(0, 60), signedAt: sig.signedAt };
    }
    return base;
  }

  function readStored() {
    try { return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
    catch { return defaults(); }
  }

  function readShared() {
    if (!location.hash.startsWith('#promise=')) return null;
    try {
      const encoded = location.hash.slice(9);
      if (encoded.length > 10000) return null;
      const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
      const value = JSON.parse(new TextDecoder().decode(bytes));
      const shared = normalize(value);
      shared.signatures = null;
      return shared;
    } catch { return null; }
  }

  let state = readStored();
  const shared = readShared();
  if (shared) {
    // Opening the same shared link again must not erase signatures already made here.
    const samePromise = ['first', 'second', 'start', 'note'].every((key) => shared[key] === state[key]);
    if (!samePromise) state = shared;
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* File previews may restrict history. */ }
  }

  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('is-visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('is-visible'), 4500);
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
      toast('Browser storage is unavailable. Print a copy to keep your promise.');
    }
  }

  function render() {
    document.querySelectorAll('[data-name]').forEach((element) => { element.textContent = state[element.dataset.name]; });
    const start = parseDate(state.start);
    const end = fiveYearsLater(start);
    $('#start-date').textContent = formatDate(start);
    $('#start-date').dateTime = state.start;
    $('#end-date').textContent = formatDate(end);
    $('#end-date').dateTime = localDate(end);
    const expired = localDate() > localDate(end);
    $('#chapter-status').textContent = expired
      ? `This chapter ended on ${formatDate(end)}. ${state.signatures ? 'Keep this memory, then start a fresh copy if you both want to renew.' : 'Choose a new start date in “Make it personal” if you both want to renew.'}`
      : `Our promise lasts through ${formatDate(end)}. After that, we choose our next chapter together.`;
    $('[data-year-range]').textContent = `${start.getFullYear()} — ${end.getFullYear()}`;
    $('#personal-note').textContent = state.note;
    document.title = `A Little Promise · ${state.first} & ${state.second}`;
    const signed = Boolean(state.signatures);
    document.body.classList.toggle('is-sealed', signed);
    $('#seal-button').hidden = signed;
    $('#seal-button').disabled = expired;
    $('#seal-button').textContent = expired ? 'This chapter has ended' : 'Seal our promise ♡';
    $('.signing-note').hidden = signed;
    $('#sealed-message').hidden = !signed;
    for (const person of ['first', 'second']) {
      const signature = $(`#signature-${person}`);
      signature.disabled = signed;
      signature.value = signed ? state.signatures[person] : '';
      const consent = $(`#consent-${person}`);
      consent.disabled = signed;
      consent.checked = signed;
      signature.closest('.signature-card').classList.toggle('is-signed', signed);
      signature.setCustomValidity('');
    }
    if (signed) {
      $('#sealed-date').textContent = `Signed together on ${formatDate(new Date(state.signatures.signedAt))}. ${storageAvailable ? 'Saved in this browser.' : 'Print a copy to keep it.'}`;
    }
  }

  $('#personalize-button').addEventListener('click', () => {
    if (state.signatures) return;
    $('#name-first').value = state.first;
    $('#name-second').value = state.second;
    $('#date-input').value = state.start;
    $('#note-input').value = state.note;
    $('#personalize-dialog').showModal();
  });

  $('#personalize-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.signatures) return;
    const start = $('#date-input').value;
    if (!parseDate(start)) {
      $('#date-input').setCustomValidity('Choose a valid date between 1900 and 9994.');
      $('#date-input').reportValidity();
      return;
    }
    state = normalize({ first: $('#name-first').value, second: $('#name-second').value, start, note: $('#note-input').value });
    persist();
    render();
    $('#personalize-dialog').close();
    if (storageAvailable) toast('Your little promise is ready.');
  });
  $('#date-input').addEventListener('input', (event) => event.target.setCustomValidity(''));

  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
  document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }));

  for (const person of ['first', 'second']) {
    $(`#signature-${person}`).addEventListener('input', (event) => event.target.setCustomValidity(event.target.value.trim() ? '' : 'Please add your name.'));
  }

  $('#signature-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.signatures) return;
    if (localDate() > localDate(fiveYearsLater(parseDate(state.start)))) return;
    const first = $('#signature-first').value.trim();
    const second = $('#signature-second').value.trim();
    if (!first || !second || !$('#consent-first').checked || !$('#consent-second').checked) return;
    state.signatures = { first, second, signedAt: new Date().toISOString() };
    persist();
    render();
    celebrate();
    $('#sealed-message').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
    $('#print-button').focus({ preventScroll: true });
    if (storageAvailable) toast('A little promise, made together. ♡');
  });

  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const container = $('#confetti-container');
    const colors = ['#ac5141', '#a4ae8c', '#d9c39d', '#e4b8aa', '#68795b'];
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * .7}s`;
      piece.style.setProperty('--drift', `${Math.random() * 240 - 120}px`);
      piece.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);
      if (i % 3 === 0) piece.style.borderRadius = '50%';
      container.appendChild(piece);
    }
    setTimeout(() => container.replaceChildren(), 4500);
  }

  $('#print-button').addEventListener('click', () => window.print());
  $('#new-copy-button').addEventListener('click', () => $('#reset-dialog').showModal());
  $('#confirm-reset-button').addEventListener('click', () => {
    state.signatures = null;
    persist();
    render();
    $('#reset-dialog').close();
    $('#signature-first').focus();
    if (storageAvailable) toast('A fresh copy, with the same full heart.');
  });

  function surpriseLink() {
    const { first, second, start, note } = state;
    const bytes = new TextEncoder().encode(JSON.stringify({ first, second, start, note }));
    const encoded = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
    return `${location.href.split('#')[0]}#promise=${encoded}`;
  }

  $('#share-button').addEventListener('click', () => {
    $('#share-url').value = surpriseLink();
    $('#share-hint').textContent = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)
      ? 'Publish the site on GitHub Pages first so your link opens for her.'
      : 'Send this to your person. To sign together, use one device and save a PDF afterward.';
    $('#share-dialog').showModal();
  });
  $('#share-url').addEventListener('click', (event) => event.target.select());
  $('#copy-link-button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#share-url').value);
      toast('Surprise link copied. ♡');
    } catch {
      $('#share-url').focus();
      $('#share-url').select();
      $('#share-hint').textContent = 'Your link is selected. Copy it with your browser’s Copy command.';
    }
  });

  persist();
  render();
})();
