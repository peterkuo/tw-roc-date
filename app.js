'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'tw-roc-date.language';
const stateStorageKey = 'tw-roc-date.state';
const SCHEMA_VERSION = 1;
const CANONICAL_URL = 'https://peterkuo.github.io/tw-roc-date/';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const rocInput = el('rocInput');
const adInput = el('adInput');
const yearSlider = el('yearSlider');
const yearMinus = el('yearMinus');
const yearToday = el('yearToday');
const yearPlus = el('yearPlus');
const cohortBefore = el('cohortBefore');
const cohortAfter = el('cohortAfter');
const timelineList = el('timelineList');
const copyBtn = el('copyBtn');
const shareBtn = el('shareBtn');
const errorBanner = el('errorBanner');
const errorResetBtn = el('errorResetBtn');

let toastTimer = 0;
function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function showFatalRecovery() {
  if (errorBanner) errorBanner.hidden = false;
}
window.addEventListener('error', showFatalRecovery);
window.addEventListener('unhandledrejection', showFatalRecovery);
if (errorResetBtn) {
  errorResetBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem(stateStorageKey);
      localStorage.removeItem(langStorageKey);
    } catch {}
    choice = undefined;
    state = { roc: defaultRoc, cohort: 'before' };
    errorBanner.hidden = true;
    translate();
  });
}

function fmt(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

el('version').textContent = RELEASE + ' · Beta by TaiOne';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

const defaultRoc = clampRoc(adToRoc(new Date().getFullYear())) ?? 115;
let state = { roc: defaultRoc, cohort: 'before' };

function loadSavedState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    const roc = clampRoc(parsed.roc);
    if (roc !== null) state.roc = roc;
    if (parsed.cohort === 'before' || parsed.cohort === 'after') state.cohort = parsed.cohort;
  } catch {}
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      roc: state.roc,
      cohort: state.cohort
    }));
  } catch {}
}

loadSavedState();
const hashInit = parseHashState(location.hash);
if (hashInit) {
  if (hashInit.roc !== null) state.roc = hashInit.roc;
  if (hashInit.cohort !== null) state.cohort = hashInit.cohort;
}

function updateUrlHash() {
  if (location.protocol === 'file:') return;
  try {
    const nextHash = '#roc=' + state.roc + '&cohort=' + state.cohort;
    if (location.hash !== nextHash) history.replaceState(null, '', nextHash);
  } catch {}
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const data = computeTimeline(state.roc, state.cohort, new Date());

  if (document.activeElement !== rocInput) rocInput.value = String(data.roc);
  if (document.activeElement !== adInput) adInput.value = String(data.ad);
  yearSlider.value = String(data.roc);
  yearSlider.setAttribute('aria-valuetext', `${t.rocPrefix} ${data.roc}${code === 'zh-TW' ? ' 年' : ''} (${data.ad})`);

  yearMinus.disabled = data.roc <= MIN_ROC;
  yearPlus.disabled = data.roc >= MAX_ROC;

  cohortBefore.classList.toggle('is-active', data.cohort === 'before');
  cohortAfter.classList.toggle('is-active', data.cohort === 'after');
  cohortBefore.setAttribute('aria-pressed', String(data.cohort === 'before'));
  cohortAfter.setAttribute('aria-pressed', String(data.cohort === 'after'));

  const actualOut = el('actualAge');
  const actualNote = el('actualAgeNote');
  const nominalOut = el('nominalAge');
  const nominalNote = el('nominalAgeNote');
  const unitEls = document.querySelectorAll('.age-unit');

  if (!data.age.born) {
    actualOut.textContent = t.futureAgeValue;
    nominalOut.textContent = '—';
    actualNote.textContent = fmt(t.futureAgeNote, { n: data.age.futureYears, ref: data.refYear });
    nominalNote.textContent = '';
    for (const u of unitEls) u.hidden = true;
  } else {
    for (const u of unitEls) u.hidden = false;
    if (data.age.actualMin === data.age.actualMax) {
      actualOut.textContent = String(data.age.actualMax);
      actualNote.textContent = fmt(t.newbornActualNote, { ref: data.refYear });
    } else {
      actualOut.textContent = `${data.age.actualMin}–${data.age.actualMax}`;
      actualNote.textContent = fmt(t.actualRangeNote, { min: data.age.actualMin, max: data.age.actualMax });
    }
    nominalOut.textContent = String(data.age.nominal);
    nominalNote.textContent = fmt(t.nominalNote, { ref: data.refYear });
  }

  const statusMap = {
    past: t.statusPast,
    current: t.statusCurrent,
    upcoming: t.statusUpcoming
  };

  timelineList.replaceChildren();
  for (const s of data.stages) {
    const li = document.createElement('li');
    li.className = `timeline-item is-${s.status}`;

    const dot = document.createElement('span');
    dot.className = 'timeline-dot';
    dot.setAttribute('aria-hidden', 'true');

    const main = document.createElement('div');
    main.className = 'timeline-main';

    const stageName = document.createElement('span');
    stageName.className = 'timeline-stage';
    stageName.textContent = t[s.key];

    const years = document.createElement('span');
    years.className = 'timeline-years';
    years.dir = 'ltr';
    years.textContent = fmt(t.timelineRange, {
      eAd: s.entryAd,
      eRoc: s.entryRoc,
      gAd: s.gradAd,
      gRoc: s.gradRoc
    });

    main.append(stageName, years);

    const badge = document.createElement('span');
    badge.className = 'timeline-badge';
    badge.textContent = statusMap[s.status];

    li.append(dot, main, badge);
    timelineList.append(li);
  }
}

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const data = computeTimeline(state.roc, state.cohort, new Date());
  const lines = [
    fmt(t.summaryHeader, { ref: data.refYear }),
    fmt(t.summaryYear, { roc: data.roc, ad: data.ad })
  ];
  if (!data.age.born) {
    lines.push(fmt(t.summaryAgeFuture, { n: data.age.futureYears, ref: data.refYear }));
  } else if (data.age.actualMin === data.age.actualMax) {
    lines.push(t.summaryAgeNewborn);
  } else {
    lines.push(fmt(t.summaryAgeBorn, {
      actual: `${data.age.actualMin}–${data.age.actualMax}`,
      nominal: data.age.nominal
    }));
  }
  lines.push(data.cohort === 'after' ? t.summaryCohortAfter : t.summaryCohortBefore);
  for (const s of data.stages) {
    const range = fmt(t.timelineRange, {
      eAd: s.entryAd,
      eRoc: s.entryRoc,
      gAd: s.gradAd,
      gRoc: s.gradRoc
    });
    lines.push(`- ${t[s.key]}: ${range}`);
  }
  lines.push(t.summaryDisclaimer);
  return lines.join('\n');
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function setRocYear(nextRoc, { syncUrl = true } = {}) {
  const clamped = clampRoc(nextRoc);
  if (clamped === null) return;
  state.roc = clamped;
  saveState();
  if (syncUrl) updateUrlHash();
  render();
}

function setCohort(nextCohort) {
  if (nextCohort !== 'before' && nextCohort !== 'after') return;
  state.cohort = nextCohort;
  saveState();
  updateUrlHash();
  render();
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  yearSlider.setAttribute('aria-label', t.sliderLabel);
  rocInput.setAttribute('aria-label', t.rocLabel);
  adInput.setAttribute('aria-label', t.adLabel);
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t[node.dataset.text];
  }
  const unitSuffix = code === 'zh-TW' ? '年' : '';
  el('rocUnit').textContent = unitSuffix;
  el('adUnit').textContent = unitSuffix;
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'tw-roc-date', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.addEventListener('change', () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
});

window.addEventListener('languagechange', () => { if (!choice) translate(); });
window.addEventListener('hashchange', () => {
  const next = parseHashState(location.hash);
  if (!next) return;
  if (next.roc !== null) state.roc = next.roc;
  if (next.cohort !== null) state.cohort = next.cohort;
  saveState();
  render();
});

el('help').addEventListener('click', () => dialog.showModal());
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
      dialog.showModal();
    }
  }
});

yearSlider.addEventListener('input', () => setRocYear(yearSlider.value));
rocInput.addEventListener('input', () => {
  const val = Number(rocInput.value);
  if (Number.isInteger(val) && val >= MIN_ROC && val <= MAX_ROC) {
    setRocYear(val);
  }
});
rocInput.addEventListener('change', () => {
  const clamped = clampRoc(rocInput.value);
  setRocYear(clamped ?? state.roc);
  rocInput.value = String(state.roc);
});
adInput.addEventListener('input', () => {
  const val = Number(adInput.value);
  const roc = adToRoc(val);
  if (Number.isInteger(val) && roc >= MIN_ROC && roc <= MAX_ROC) {
    setRocYear(roc);
  }
});
adInput.addEventListener('change', () => {
  const val = Number(adInput.value);
  const clamped = Number.isFinite(val) ? clampRoc(adToRoc(val)) : null;
  setRocYear(clamped ?? state.roc);
  adInput.value = String(rocToAd(state.roc));
});

yearMinus.addEventListener('click', () => setRocYear(state.roc - 1));
yearPlus.addEventListener('click', () => setRocYear(state.roc + 1));
yearToday.addEventListener('click', () => {
  const todayRoc = clampRoc(adToRoc(new Date().getFullYear())) ?? 115;
  setRocYear(todayRoc);
});

cohortBefore.addEventListener('click', () => setCohort('before'));
cohortAfter.addEventListener('click', () => setCohort('after'));

copyBtn.addEventListener('click', async () => {
  const t = messages[currentLang()];
  const ok = await copyText(buildSummaryText());
  showToast(ok ? t.copiedToast : t.copyFailedToast);
});

shareBtn.addEventListener('click', async () => {
  const code = currentLang();
  const t = messages[code];
  const baseUrl = location.protocol === 'file:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost'
    ? CANONICAL_URL
    : location.origin + location.pathname;
  const shareUrl = `${baseUrl}#roc=${state.roc}&cohort=${state.cohort}`;
  const shareText = `${buildSummaryText()}\n${shareUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: shareText, url: shareUrl });
      showToast(t.sharedToast);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyText(shareText);
  showToast(ok ? t.copiedToast : t.copyFailedToast);
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
