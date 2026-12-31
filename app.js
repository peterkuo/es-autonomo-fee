'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-autonomo-fee.language';
const stateKey = 'es-autonomo-fee.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  grossMonthly: 2500,
  expensesMonthly: 400,
  plan: 'standard',
  irpfMode: 'm130',
  autonomoType: 'individual',
  yearRule: '2026',
  inspectTier: 0
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  const loc = currentLang() === 'es' ? 'es-ES' : 'en-IE';
  return Number(amount).toLocaleString(loc, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' €';
}

function formatEurShort(amount) {
  const loc = currentLang() === 'es' ? 'es-ES' : 'en-IE';
  return Math.round(Number(amount)).toLocaleString(loc) + ' €';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-autonomo-fee', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('tramoSvg');
  if (!svg) return;
  const W = 640;
  const H = 218;
  const pad = { top: 24, right: 16, bottom: 28, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxQuota = 650;

  const yOf = q => pad.top + (1 - Math.min(maxQuota, Math.max(0, q)) / maxQuota) * plotH;
  const nodes = [];

  // Horizontal Y gridlines (100€, 200€, 300€, 400€, 500€, 600€)
  for (let val = 100; val <= 600; val += 100) {
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 7, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, val + '€'));
  }

  // Divider between Reduced table (T1-T3) and General table (T4-T15)
  const slotW = plotW / 15;
  const divX = pad.left + 3 * slotW;
  nodes.push(svgEl('line', {
    x1: divX, y1: pad.top, x2: divX, y2: H - pad.bottom,
    stroke: '#c6c3b6', 'stroke-width': 1, 'stroke-dasharray': '3 3'
  }));

  // 15 tier bars
  const inspected = state.inspectTier || result.tier.tier;
  for (let i = 0; i < result.tiers.length; i++) {
    const t = result.tiers[i];
    const barW = Math.max(12, slotW - 8);
    const x = pad.left + i * slotW + (slotW - barW) / 2;
    const y = yOf(t.quotaMin);
    const h = Math.max(2, H - pad.bottom - y);
    const isActive = t.active;
    const isInspected = t.tier === inspected;
    const fill = isActive ? '#2f5746' : (isInspected ? '#5c7c6d' : '#c6c3b6');

    nodes.push(svgEl('rect', {
      x, y, width: barW, height: h, rx: 4,
      fill, 'data-tier': t.tier,
      stroke: isInspected && !isActive ? '#252f28' : 'none',
      'stroke-width': isInspected && !isActive ? 1.5 : 0
    }));

    nodes.push(svgEl('text', {
      x: x + barW / 2, y: H - 9,
      'text-anchor': 'middle',
      fill: isActive ? '#2f5746' : '#5b665e',
      'font-size': isActive ? 11.5 : 10.5,
      'font-weight': isActive ? 700 : 500
    }, 'T' + t.tier));

    if (isActive || isInspected) {
      nodes.push(svgEl('text', {
        x: x + barW / 2, y: Math.max(13, y - 5),
        'text-anchor': 'middle',
        fill: isActive ? '#2f5746' : '#252f28',
        'font-size': 10.5,
        'font-weight': 700
      }, Math.round(t.quotaMin) + '€'));
    }
  }

  // Tarifa Plana €80 reference line
  const tpY = yOf(TARIFA_PLANA_EUR);
  nodes.push(svgEl('line', {
    x1: pad.left, y1: tpY, x2: W - pad.right, y2: tpY,
    stroke: '#9a5b13', 'stroke-width': state.plan === 'tarifa_plana' ? 2 : 1.3,
    'stroke-dasharray': '5 4'
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateAutonomo(state);
  state = res.config;

  // Review-due yellow banner (R130 / R196 — keeps calculator open)
  const reviewBanner = el('reviewBanner');
  if (reviewBanner) {
    const notice = typeof checkLawReviewNotice === 'function' ? checkLawReviewNotice() : res.lawReviewNotice;
    if (notice && notice.due) {
      reviewBanner.hidden = false;
      reviewBanner.textContent = t.reviewDueNotice.replace('{date}', LAW_META.reviewDue);
    } else {
      reviewBanner.hidden = true;
      reviewBanner.textContent = '';
    }
  }

  // Hero card
  const pill = el('statusPill');
  pill.dataset.regime = state.plan;
  if (state.plan === 'tarifa_plana') {
    pill.textContent = t.tarifaStatusLabel
      .replace('{tier}', String(res.tier.tier))
      .replace('{std}', formatEur(res.standardSsMonthly));
    el('tarifaBanner').hidden = false;
    el('tarifaBanner').textContent = t.tarifaNote
      .replace('{save}', formatEur(res.tarifaSavingsMonthly))
      .replace('{tier}', String(res.tier.tier));
  } else {
    pill.textContent = t.tierStatusLabel
      .replace('{tier}', String(res.tier.tier))
      .replace('{table}', res.tier.table === 'reduced' ? t.tableReduced : t.tableGeneral);
    el('tarifaBanner').hidden = true;
    el('tarifaBanner').textContent = '';
  }

  el('quotaValue').textContent = formatEur(res.ssQuotaMonthly);
  el('takeHomeValue').textContent = formatEur(res.netTakeHomeMonthly);

  // Segmented controls
  for (const btn of document.querySelectorAll('[data-plan]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.plan === state.plan));
  }
  for (const btn of document.querySelectorAll('[data-irpf]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.irpf === state.irpfMode));
  }
  for (const btn of document.querySelectorAll('[data-type]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.type === state.autonomoType));
  }
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.yearRule));
  }

  // Numeric inputs sync
  const grossEl = el('gross');
  if (document.activeElement !== grossEl) grossEl.value = String(state.grossMonthly);
  syncAmountRange(el('grossRange'), state.grossMonthly, 0, 10000, 50);

  const expEl = el('expenses');
  if (document.activeElement !== expEl) expEl.value = String(state.expensesMonthly);
  syncAmountRange(el('expRange'), state.expensesMonthly, 0, 5000, 25);

  // Breakdown cells
  const dedPct = Math.round(res.genericDedRate * 100);
  el('bdCompLabel').textContent = t.breakdownComputable.replace('{pct}', String(dedPct));
  el('bdComp').textContent = formatEur(res.computableNetMonthly);
  el('bdTierBase').textContent = `T${res.tier.tier} · ${formatEur(res.tier.baseMin)}`;
  el('bdIrpfQ').textContent = formatEur(res.irpfQuarterly);
  el('bdNetMonth').textContent = formatEur(res.netTakeHomeMonthly);
  el('quarterlyReserve').textContent = t.quarterlyBox.replace('{total}', formatEur(res.quarterlyReserve));

  // Inspected tier summary below chart (distinguish active vs inspected & show delta to next tier)
  const inspTierNum = state.inspectTier || res.tier.tier;
  const inspTier = res.tiers[inspTierNum - 1];
  const rangeStr = inspTier.maxNet === Infinity
    ? t.inspectRangeAbove.replace('{min}', formatEurShort(inspTier.minNet))
    : `${formatEurShort(inspTier.minNet)} – ${formatEurShort(inspTier.maxNet)}`;
  const isOtherTier = Boolean(state.inspectTier && state.inspectTier !== res.tier.tier);
  const headLabel = isOtherTier
    ? t.inspectViewingOther.replace('{tier}', String(inspTier.tier)).replace('{current}', String(res.tier.tier))
    : t.inspectPrefix.replace('{tier}', String(inspTier.tier));
  let deltaNote = '';
  if (!isOtherTier && res.tier.maxNet !== Infinity) {
    const gap = Math.max(0.01, +(res.tier.maxNet - res.computableNetMonthly + 0.01).toFixed(2));
    deltaNote = t.inspectNextDelta
      .replace('{delta}', formatEur(gap))
      .replace('{next}', String(res.tier.tier + 1));
  }
  el('tierInspectBar').textContent =
    `${headLabel}: ${rangeStr} · ${formatEur(inspTier.quotaMin)} – ${formatEur(inspTier.quotaMax)}${deltaNote} (${t.inspectHint})`;

  renderChart(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-plan]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, plan: btn.dataset.plan });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-irpf]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, irpfMode: btn.dataset.irpf });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-type]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, autonomoType: btn.dataset.type });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, yearRule: btn.dataset.year });
    saveState();
    render();
  };
}

function updateGross(next) {
  state = normalizeConfig({ ...state, grossMonthly: Math.max(0, next), inspectTier: 0 });
  saveState();
  render();
}

el('grossDown').onclick = () => updateGross(state.grossMonthly - 100);
el('grossUp').onclick = () => updateGross(state.grossMonthly + 100);
el('gross').oninput = () => {
  const raw = el('gross').value.trim();
  if (!raw) return;
  const parsed = CalculatorKit.parseStrictInputNumber(raw, { digits: 2, decimal: '.', group: ',', signed: false, min: 0n, max: 5000000n });
  if (parsed.status === 'ok') updateGross(Number(parsed.value) / 100);
};
el('gross').onblur = () => {
  const raw = el('gross').value.trim();
  if (raw) {
    const parsed = CalculatorKit.parseStrictInputNumber(raw, { digits: 2, decimal: '.', group: ',', signed: false, min: 0n, max: 5000000n });
    if (parsed.status !== 'ok') showToast(messages[currentLang()].inputRangeHint, { durationMs: 2400 });
  }
  el('gross').value = String(state.grossMonthly);
};
el('grossRange').oninput = () => updateGross(Number(el('grossRange').value));

function updateExpenses(next) {
  state = normalizeConfig({ ...state, expensesMonthly: Math.max(0, next), inspectTier: 0 });
  saveState();
  render();
}

el('expDown').onclick = () => updateExpenses(state.expensesMonthly - 50);
el('expUp').onclick = () => updateExpenses(state.expensesMonthly + 50);
el('expenses').oninput = () => {
  const raw = el('expenses').value.trim();
  if (!raw) return;
  const parsed = CalculatorKit.parseStrictInputNumber(raw, { digits: 2, decimal: '.', group: ',', signed: false, min: 0n, max: 5000000n });
  if (parsed.status === 'ok') updateExpenses(Number(parsed.value) / 100);
};
el('expenses').onblur = () => {
  const raw = el('expenses').value.trim();
  if (raw) {
    const parsed = CalculatorKit.parseStrictInputNumber(raw, { digits: 2, decimal: '.', group: ',', signed: false, min: 0n, max: 5000000n });
    if (parsed.status !== 'ok') showToast(messages[currentLang()].inputRangeHint, { durationMs: 2400 });
  }
  el('expenses').value = String(state.expensesMonthly);
};
el('expRange').oninput = () => updateExpenses(Number(el('expRange').value));

el('tramoSvg').addEventListener('pointerdown', e => {
  const svg = el('tramoSvg');
  if (!svg) return;
  const bar = e.target.closest?.('[data-tier]');
  if (bar) {
    state = normalizeConfig({ ...state, inspectTier: Number(bar.getAttribute('data-tier')) });
  } else {
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * 640;
    const t = Math.max(0, Math.min(0.999, (svgX - 48) / (640 - 48 - 16)));
    state = normalizeConfig({ ...state, inspectTier: Math.floor(t * 15) + 1 });
  }
  saveState();
  render();
});

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateAutonomo(state);
  const irpfLabel = state.irpfMode === 'm130' ? t.irpfM130
    : state.irpfMode === 'ret15' ? t.irpfRet15 : t.irpfRet7;
  const text = t.summaryTemplate
    .replace('{regime}', state.plan === 'tarifa_plana' ? t.planTarifa : t.planStandard)
    .replace('{gross}', formatEur(state.grossMonthly))
    .replace('{expenses}', formatEur(state.expensesMonthly))
    .replace('{pct}', String(Math.round(res.genericDedRate * 100)))
    .replace('{compNet}', formatEur(res.computableNetMonthly))
    .replace('{tier}', String(res.tier.tier))
    .replace('{ss}', formatEur(res.ssQuotaMonthly))
    .replace('{irpfMode}', irpfLabel)
    .replace('{irpfQ}', formatEur(res.irpfQuarterly))
    .replace('{net}', formatEur(res.netTakeHomeMonthly));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}
