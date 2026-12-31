'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'us-ship-box.state.v1';
const DEFAULT_STATE = { l: '14', w: '10', h: '8', wt: '3', div: 139 };

const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastMsg = el('toastMsg');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoSnapshot = null;
let state = { ...DEFAULT_STATE };

function showToast(message, options = {}) {
  if (!toast || !toastMsg) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastMsg.textContent = String(message ?? '');
  if (toastUndo) {
    if (typeof options.onUndo === 'function') {
      toastUndo.hidden = false;
      toastUndo.onclick = () => {
        options.onUndo();
        hideToast();
      };
    } else {
      toastUndo.hidden = true;
      toastUndo.onclick = null;
    }
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function translate() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key]) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'us-ship-box', v: ver, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function cleanNumStr(val, maxVal) {
  if (val === null || val === undefined) return '';
  const trimmed = String(val).trim();
  if (!trimmed) return '';
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0 || n > maxVal) return '';
  return trimmed;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schemaVersion === 1) {
        state = {
          l: cleanNumStr(parsed.l, 150),
          w: cleanNumStr(parsed.w, 150),
          h: cleanNumStr(parsed.h, 150),
          wt: cleanNumStr(parsed.wt, 150),
          div: parsed.div === 166 ? 166 : 139
        };
      }
    }
  } catch {}

  const hash = location.hash ? location.hash.slice(1) : '';
  if (hash) {
    const params = new URLSearchParams(hash);
    if (params.has('l') || params.has('w') || params.has('h')) {
      const l = cleanNumStr(params.get('l'), 150);
      const w = cleanNumStr(params.get('w'), 150);
      const h = cleanNumStr(params.get('h'), 150);
      const wt = cleanNumStr(params.get('wt'), 150);
      const div = params.get('div') === '166' ? 166 : 139;
      if (l && w && h) {
        state = { l, w, h, wt, div };
      }
    }
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, ...state }));
  } catch {}
}

function syncInputsFromState() {
  el('dimL').value = state.l;
  el('dimW').value = state.w;
  el('dimH').value = state.h;
  el('weightLb').value = state.wt;
  el('div139').setAttribute('aria-pressed', String(state.div === 139));
  el('div166').setAttribute('aria-pressed', String(state.div === 166));
}

function renderFlatRateList(items, ready) {
  const list = el('flatRateList');
  list.replaceChildren();
  for (const item of items) {
    const li = document.createElement('li');
    li.className = 'flatrate-item' + (ready && item.recommended ? ' recommended' : '');

    const info = document.createElement('div');
    info.className = 'flatrate-info';
    const name = document.createElement('span');
    name.className = 'flatrate-name';
    name.textContent = item.name;
    const dims = document.createElement('span');
    dims.className = 'flatrate-dims';
    const priceNote = item.commercialPrice
      ? ` · $${item.commercialPrice.toFixed(2)} comm / $${item.retailPrice.toFixed(2)} retail`
      : ` · $${item.retailPrice.toFixed(2)} retail`;
    dims.textContent = item.dimLabel + priceNote;
    info.append(name, dims);

    const badge = document.createElement('span');
    if (!ready) {
      badge.className = 'fit-badge no-fit';
      badge.textContent = '—';
    } else if (item.overWeight) {
      badge.className = 'fit-badge no-fit';
      badge.textContent = 'Over 70 lb';
    } else if (item.fits) {
      badge.className = 'fit-badge ' + (item.recommended ? 'fits' : 'fits-alt');
      const margin = item.minClearance.toFixed(2).replace(/\.?0+$/, '');
      badge.textContent = item.recommended
        ? (item.approx ? 'Best fit (approx)' : `Best fit (+${margin}")`)
        : (item.approx ? 'Approx fit' : `Fits (+${margin}")`);
    } else {
      badge.className = 'fit-badge no-fit';
      badge.textContent = `+${item.overBy}" over`;
    }

    li.append(info, badge);
    list.append(li);
  }
}

let lastAnalysis = null;

function render() {
  const res = ShipBoxCalc.analyzePackage({
    length: state.l,
    width: state.w,
    height: state.h,
    weightLb: state.wt,
    divisor: state.div
  });
  lastAnalysis = res;

  const badge = el('surchargeBadge');
  if (!res.ready) {
    el('billableOut').textContent = '—';
    el('billableSub').textContent = 'Enter box length, width, and height in inches.';
    badge.className = 'status-pill neutral';
    badge.textContent = 'Waiting for dimensions';
    el('roundedOut').textContent = '—';
    el('volumeOut').textContent = '—';
    el('uspsRuleOut').textContent = '—';
    el('upsFedexOut').textContent = '—';
    el('upsRetailOut').textContent = '—';
    el('uspsOut').textContent = '—';
    renderFlatRateList(res.flatRate, false);
    return;
  }

  el('billableOut').textContent = `${res.billableLb} lb`;
  if (res.weightLb === null) {
    el('billableSub').textContent = `DIM weight ${res.activeDimLb} lb (÷${res.divisor}). Add actual weight to check surcharge.`;
    badge.className = 'status-pill neutral';
    badge.textContent = `DIM ${res.activeDimLb} lb`;
  } else if (res.hasSurcharge) {
    el('billableSub').textContent = `Actual ${res.actualBilledLb} lb billed → DIM ${res.activeDimLb} lb (÷${res.divisor})`;
    badge.className = 'status-pill warn';
    badge.textContent = `DIM Surcharge +${res.surchargeLb} lb`;
  } else {
    el('billableSub').textContent = `Actual ${res.actualBilledLb} lb ≥ DIM ${res.activeDimLb} lb (÷${res.divisor})`;
    badge.className = 'status-pill ok';
    badge.textContent = 'No DIM Surcharge';
  }

  el('roundedOut').textContent = res.roundedDims.join('×') + ' in' + (res.wasRounded ? ' (ceil)' : '');
  el('volumeOut').textContent = `${res.volumeCuIn.toLocaleString('en-US')} in³ (${res.volumeCuFt.toFixed(2)} ft³)`;
  el('uspsRuleOut').textContent = res.uspsExempt ? 'Exempt (≤ 1,728)' : 'DIM applies (> 1,728)';

  el('upsFedexOut').textContent = `${res.upsFedexBillable} lb (DIM ${res.dim139} lb)`;
  el('upsRetailOut').textContent = `${res.upsRetailBillable} lb (DIM ${res.dim166} lb)`;
  el('uspsOut').textContent = res.uspsExempt
    ? `${res.uspsBillable} lb (Actual, no DIM)`
    : `${res.uspsBillable} lb (DIM ${res.dim139} lb)`;

  renderFlatRateList(res.flatRate, true);
}

function updateFromInputs() {
  state.l = el('dimL').value;
  state.w = el('dimW').value;
  state.h = el('dimH').value;
  state.wt = el('weightLb').value;
  saveState();
  render();
}

function buildShareSummary() {
  if (!lastAnalysis || !lastAnalysis.ready) {
    return 'DIM Weight Checker (US) — Calculate UPS/FedEx/USPS DIM weight & Flat Rate box fit.';
  }
  const r = lastAnalysis;
  const best = r.flatRate.find(c => c.recommended);
  const fitText = best ? `Fits USPS ${best.shortName}` : 'Does not fit standard Flat Rate boxes';
  const wtPart = r.weightLb !== null ? `${r.weightLb} lb actual → ` : '';
  const surPart = r.hasSurcharge ? ` (DIM surcharge +${r.surchargeLb} lb)` : '';
  const hash = `#l=${encodeURIComponent(state.l)}&w=${encodeURIComponent(state.w)}&h=${encodeURIComponent(state.h)}&wt=${encodeURIComponent(state.wt)}&div=${state.div}`;
  const base = location.protocol === 'file:' ? 'https://peterkuo.github.io/us-ship-box/' : location.href.split('#')[0];
  return `Package ${state.l}×${state.w}×${state.h} in (${wtPart}${r.billableLb} lb billable at ÷${r.divisor}${surPart}) · ${fitText}\n${base}${hash}`;
}

async function handleShare() {
  const summary = buildShareSummary();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'DIM Weight Checker', text: summary });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(summary);
      showToast(messages.en.copied);
      return;
    } catch {}
  }
  showToast('Copy from summary: ' + summary.split('\n')[0], { durationMs: 3600 });
}

function hasActiveWork() {
  return Boolean(state.l || state.w || state.h || state.wt);
}

el('version').textContent = (typeof RELEASE === 'string' ? RELEASE : 'v001') + ' · Beta';
el('help').onclick = () => dialog.showModal();

for (const id of ['dimL', 'dimW', 'dimH', 'weightLb']) {
  el(id).addEventListener('input', updateFromInputs);
}

el('div139').onclick = () => {
  state.div = 139;
  syncInputsFromState();
  saveState();
  render();
};

el('div166').onclick = () => {
  state.div = 166;
  syncInputsFromState();
  saveState();
  render();
};

el('presetTrap').onclick = () => {
  state = { l: '14', w: '10', h: '8', wt: '3', div: 139 };
  syncInputsFromState();
  saveState();
  render();
};

el('presetFit').onclick = () => {
  state = { l: '10', w: '8', h: '4', wt: '5', div: 139 };
  syncInputsFromState();
  saveState();
  render();
};

el('clearBtn').onclick = () => {
  const prev = { ...state };
  if (!prev.l && !prev.w && !prev.h && !prev.wt) return;
  undoSnapshot = prev;
  state = { l: '', w: '', h: '', wt: '', div: state.div };
  syncInputsFromState();
  saveState();
  render();
  showToast(messages.en.cleared, {
    durationMs: 4200,
    onUndo: () => {
      if (!undoSnapshot) return;
      state = { ...undoSnapshot };
      undoSnapshot = null;
      syncInputsFromState();
      saveState();
      render();
    }
  });
};

el('shareBtn').onclick = handleShare;

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error occurred. Tap Clear or reload.', { durationMs: 4000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected action error. Please try again.', { durationMs: 4000 });
});

translate();
loadState();
syncInputsFromState();
render();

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
