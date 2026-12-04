const state = {
  payload: null,
  sources: null,
  sourcesDate: '',
  range: null,
  periodLabel: '',
  sourceKey: '',
  sourcePage: 1,
  sourceQuery: '',
  sourceSub: '',
  sourcePageSize: 25,
  sourceSortKey: 'polda',
  sourceSortDir: 'asc',
  sourceDetails: new Map(),
  sourceDetail: null,
  level: 'polres',
  query: '',
  status: 'all',
  sortKey: 'polda',
  sortDir: 'asc',
  page: 1,
  pageSize: 25,
  today: '',
  charts: { bar: null, status: null },
};

const numberFormat = new Intl.NumberFormat('id-ID');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const countUps = new Map();
let motionContext = null;

const PALETTE = {
  ink: '#1F2630',
  muted: '#565E6B',
  line: '#D9D4C9',
  card: '#FAF9F6',
  accent: '#1F5F8B',
  primary: '#232A34',
  marka: '#F2B705',
  sudah: '#2F6F5E',
  belumSlice: '#8A8174',
  zero: '#D9D4C9',
};

const els = {
  form: document.getElementById('filters'),
  tanggal: document.getElementById('tanggal'),
  bulan: document.getElementById('bulan'),
  semesterWrap: document.getElementById('semester-wrap'),
  semesterHalf: document.getElementById('semester-half'),
  semesterYear: document.getElementById('semester-year'),
  tahun: document.getElementById('tahun'),
  anchorLabel: document.getElementById('anchor-label'),
  anchorHint: document.getElementById('anchor-hint'),
  compareLine: document.getElementById('compare-line'),
  compareLabel: document.getElementById('compare-label'),
  compareValue: document.getElementById('compare-value'),
  compareTrend: document.getElementById('compare-trend'),
  compareSudah: document.getElementById('compare-sudah'),
  compareSudahLabel: document.getElementById('compare-sudah-label'),
  compareSudahValue: document.getElementById('compare-sudah-value'),
  compareSudahTrend: document.getElementById('compare-sudah-trend'),
  compareBelum: document.getElementById('compare-belum'),
  compareBelumLabel: document.getElementById('compare-belum-label'),
  compareBelumValue: document.getElementById('compare-belum-value'),
  compareBelumTrend: document.getElementById('compare-belum-trend'),
  kategori: document.getElementById('kategori'),
  submit: document.getElementById('submit-btn'),
  loadbar: document.getElementById('loadbar'),
  alert: document.getElementById('alert'),
  result: document.getElementById('result-line'),
  entitasHelp: document.getElementById('entitas-help'),
  entitasPop: document.getElementById('entitas-pop'),
  mastDate: document.getElementById('mast-date'),
  kpiTotal: document.getElementById('kpi-total'),
  kpiSudah: document.getElementById('kpi-sudah'),
  kpiBelum: document.getElementById('kpi-belum'),
  kpiTotalNote: document.getElementById('kpi-total-note'),
  kpiSudahNote: document.getElementById('kpi-sudah-note'),
  kpiBelumLabel: document.getElementById('kpi-belum-label'),
  kpiBelumNote: document.getElementById('kpi-belum-note'),
  statusTitle: document.getElementById('status-title'),
  statusSub: document.getElementById('status-sub'),
  statusCaption: document.getElementById('status-caption'),
  legendSudahLabel: document.getElementById('legend-sudah-label'),
  legendBelumLabel: document.getElementById('legend-belum-label'),
  catBoard: document.getElementById('cat-board'),
  jumlahBoard: document.getElementById('jumlah-board'),
  jumlahSub: document.getElementById('jumlah-sub'),
  chartTitle: document.getElementById('chart-title'),
  chartSub: document.getElementById('chart-sub'),
  barBox: document.getElementById('bar-box'),
  chartEmpty: document.getElementById('chart-empty'),
  donutLayout: document.getElementById('donut-layout'),
  statusRate: document.getElementById('status-rate'),
  legendSudah: document.getElementById('legend-sudah'),
  legendBelum: document.getElementById('legend-belum'),
  legendTotal: document.getElementById('legend-total'),
  statusEmpty: document.getElementById('status-empty'),
  search: document.getElementById('search'),
  exportBtn: document.getElementById('export-btn'),
  reportBtn: document.getElementById('report-btn'),
  sourceNote: document.getElementById('source-note'),
  sourceNav: document.getElementById('source-nav'),
  sourceDetail: document.getElementById('source-detail'),
  sourceSearch: document.getElementById('source-search'),
  sourcePageSize: document.getElementById('source-page-size'),
  sourceExport: document.getElementById('source-export-btn'),
  pageSize: document.getElementById('page-size'),
  tbody: document.getElementById('tbody'),
  pager: document.getElementById('pager'),
  range: document.getElementById('range-label'),
  countAll: document.getElementById('count-all'),
  countSudah: document.getElementById('count-sudah'),
  countBelum: document.getElementById('count-belum'),
};

if (window.Chart) {
  Chart.defaults.font.family = '"Inter", "Segoe UI", sans-serif';
  Chart.defaults.color = PALETTE.muted;
  Chart.defaults.animation = reduceMotion ? false : { duration: 700 };
}

function fmt(value) {
  return numberFormat.format(value || 0);
}

function paintCount(el, value) {
  const end = Number(value) || 0;
  const previous = Number(el.dataset.count);
  const start = Number.isFinite(previous) ? previous : 0;
  el.dataset.count = String(end);
  const CountUp = window.countUp && window.countUp.CountUp;
  if (reduceMotion || !CountUp || start === end) {
    const running = countUps.get(el);
    if (running) running.onDestroy();
    countUps.delete(el);
    el.textContent = fmt(end);
    return;
  }
  const running = countUps.get(el);
  if (running && !running.error) {
    running.update(end);
    return;
  }
  const counter = new CountUp(el, end, {
    startVal: start,
    duration: 0.9,
    formattingFn: (n) => fmt(Math.round(n)),
  });
  if (counter.error) {
    el.textContent = fmt(end);
    return;
  }
  countUps.set(el, counter);
  counter.start();
}

function fillMeter(bar) {
  if (!bar) return;
  if (reduceMotion) {
    bar.style.transform = 'scaleX(1)';
    return;
  }
  bar.style.transition = 'none';
  bar.style.transform = 'scaleX(0)';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      bar.style.transition = 'transform 700ms cubic-bezier(.2, .7, .2, 1)';
      bar.style.transform = 'scaleX(1)';
    });
  });
}

function placeSegment(segment) {
  const indicator = segment.querySelector('.seg-indicator');
  const active = segment.querySelector('[aria-pressed="true"]');
  if (!indicator || !active) return;
  indicator.style.width = `${active.offsetWidth}px`;
  indicator.style.transform = `translateX(${active.offsetLeft}px)`;
}

function placeSegments() {
  document.querySelectorAll('.segment.is-slide').forEach(placeSegment);
}

function playEntrance() {
  if (reduceMotion || !window.gsap) return;
  const nodes = ['.filters', '.kpis', '.charts', '.jumlah-panel', '.table-panel', '.source-panel']
    .map((selector) => document.querySelector(selector))
    .filter(Boolean);
  motionContext = window.gsap.context(() => {
    window.gsap.from(nodes, {
      y: 10,
      autoAlpha: 0,
      duration: 0.42,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'transform,opacity,visibility',
    });
  });
}

function releaseMotion() {
  countUps.forEach((counter) => counter.onDestroy());
  countUps.clear();
  if (motionContext) motionContext.revert();
  motionContext = null;
  if (window.gsap) window.gsap.globalTimeline.clear();
}

function currentPeriode() {
  return document.querySelector('[data-periode][aria-pressed="true"]')?.dataset.periode || 'harian';
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function isoDate(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function lastDay(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function capToday(iso) {
  return state.today && iso > state.today ? state.today : iso;
}

function rawPeriodEnd() {
  const periode = currentPeriode();
  if (periode === 'bulanan') {
    const match = /^(\d{4})-(\d{2})$/.exec(els.bulan.value || '');
    if (!match) return '';
    const year = Number(match[1]);
    const month = Number(match[2]);
    return isoDate(year, month, lastDay(year, month));
  }
  if (periode === 'semester') {
    const year = Number(els.semesterYear.value);
    return els.semesterHalf.value === '1' ? isoDate(year, 6, 30) : isoDate(year, 12, 31);
  }
  if (periode === 'tahunan') return isoDate(Number(els.tahun.value), 12, 31);
  return els.tanggal.value;
}

function anchorDate() {
  const raw = rawPeriodEnd();
  if (!raw) return '';
  return currentPeriode() === 'harian' ? raw : capToday(raw);
}

function fillYearSelects(today) {
  const year = Number(String(today).slice(0, 4));
  const options = [];
  for (let value = year; value >= year - 6; value -= 1) options.push(`<option value="${value}">${value}</option>`);
  const html = options.join('');
  els.semesterYear.innerHTML = html;
  els.tahun.innerHTML = html;
}

function rememberAnchor(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return;
  const year = Number(match[1]);
  const month = Number(match[2]);
  els.tanggal.value = iso;
  els.bulan.value = `${match[1]}-${match[2]}`;
  if ([...els.semesterYear.options].some((option) => option.value === match[1])) els.semesterYear.value = match[1];
  if ([...els.tahun.options].some((option) => option.value === match[1])) els.tahun.value = match[1];
  els.semesterHalf.value = month <= 6 ? '1' : '2';
}

function syncPeriodControls() {
  const periode = currentPeriode();
  els.form.dataset.periode = periode;
  els.tanggal.hidden = periode !== 'harian';
  els.bulan.hidden = periode !== 'bulanan';
  els.semesterWrap.hidden = periode !== 'semester';
  els.tahun.hidden = periode !== 'tahunan';
  els.tanggal.required = periode === 'harian';
  els.bulan.required = periode === 'bulanan';
  els.anchorLabel.textContent = {
    harian: 'Tanggal',
    bulanan: 'Bulan',
    semester: 'Semester',
    tahunan: 'Tahun',
  }[periode];
  const raw = rawPeriodEnd();
  const capped = anchorDate();
  els.anchorHint.textContent = periode === 'harian' || !raw
    ? ''
    : (capped < raw ? 'Periode berjalan, dihitung sampai hari ini' : 'Periode utuh');
}

function isComparing(payload) {
  const periode = payload?.filters?.periode || 'harian';
  return periode !== 'harian';
}

function compareNote(current, previous) {
  const curr = Number(current) || 0;
  const prev = Number(previous) || 0;
  if (!prev && !curr) return '0%';
  if (!prev) return 'baru';
  const pct = ((curr - prev) / prev) * 100;
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(pct));
  if (pct > 0.05) return `▲ ${formatted}%`;
  if (pct < -0.05) return `▼ ${formatted}%`;
  return '0%';
}

function formatDate(iso, month = 'short') {
  if (!iso) return '—';
  const [year, mon, day] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month,
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, mon - 1, day)));
}

function formatPercent(part, total) {
  if (!total || !part) return '0%';
  const value = (part / total) * 100;
  if (value > 0 && value < 0.1) return '< 0,1%';
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value)}%`;
}

const CATEGORY_LABELS = {
  'PANJANG JALAN': 'Data Jalan',
};

const DISPLAY_LABELS = {
  'PANJANG JALAN': 'Data Jalan',
  'DRIVING LICENSE': 'Driving License',
  'RAWAN TINDAK PIDANA': 'Rawan Tindak Pidana',
  'RAWAN LANGGAR': 'Rawan Langgar',
  PENDUDUK: 'Penduduk',
  BLACKSPOT: 'Blackspot',
  TROUBLESPOT: 'Troublespot',
  'PEOPLE MOBILITY': 'People Mobility',
  'RAWAN MACET / PERLAMBATAN': 'Rawan Macet / Perlambatan',
  VEHICLE: 'Vehicle',
  TRAFFIC: 'Traffic',
  'RAWAN LAKA': 'Rawan Laka',
  ACCIDENT: 'Accident',
  'RAWAN BENCANA': 'Rawan Bencana',
  'OBJECT VITAL': 'Object Vital',
  'OPERATION CONTROL': 'Operation Control',
  'CONTIGENCY SERVICE': 'Contingency Service',
  'MEDIA ACTIVITY': 'Media Activity',
  VIOLATION: 'Violation',
};

function categoryLabel(name) {
  const key = String(name || '').trim().toUpperCase();
  return CATEGORY_LABELS[key] || name || '—';
}

function displayCategory(name) {
  const key = String(name || '').trim().toUpperCase();
  return DISPLAY_LABELS[key] || categoryLabel(name);
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function showError(message) {
  els.alert.hidden = false;
  els.alert.textContent = message;
}

function clearError() {
  els.alert.hidden = true;
  els.alert.textContent = '';
}

function setLoading(on) {
  els.loadbar.hidden = !on;
  els.submit.disabled = on;
  if (els.reportBtn) els.reportBtn.disabled = on;
  document.body.classList.toggle('is-loading', on);
}

function currentLevel() {
  return state.level === 'polda' ? 'polda' : 'polres';
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = [data.error, data.detail].filter(Boolean).join('. ');
    throw new Error(message || `Permintaan gagal (${response.status}).`);
  }
  return data;
}

async function boot() {
  try {
    const meta = await readJson(await fetch('/api/meta'));
    for (const category of meta.categories || []) {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = displayCategory(category);
      els.kategori.append(option);
    }
    state.today = meta.today;
    fillYearSelects(meta.today);
    rememberAnchor(meta.today);
    syncPeriodControls();
    els.mastDate.textContent = formatDate(meta.today, 'long');
    await load({ refresh: false });
  } catch (err) {
    els.mastDate.textContent = 'Database belum terjangkau';
    showError(err.message || 'Gagal memuat metadata dashboard.');
  }
}

let loadRequest = 0;

async function load({ refresh }) {
  const requestId = ++loadRequest;
  clearError();
  setLoading(true);
  const tanggal = anchorDate();
  if (!tanggal) {
    showError('Pilih periode yang valid.');
    if (requestId === loadRequest) setLoading(false);
    return;
  }
  const params = new URLSearchParams({
    tanggal,
    level: currentLevel(),
    periode: currentPeriode(),
  });
  if (els.kategori.value) params.set('kategori', els.kategori.value);
  if (refresh) params.set('refresh', '1');

  try {
    const payload = await readJson(await fetch(`/api/kompulir?${params.toString()}`));
    if (requestId !== loadRequest) return;
    state.page = 1;
    if (isComparing(payload)) state.status = 'all';
    state.payload = payload;
    state.periodLabel = payload.filters.label || formatDate(payload.filters.tanggal, 'long');
    els.mastDate.textContent = state.periodLabel;
    renderSummary(payload);
    renderCharts(payload);
    renderTable();
    loadSources(payload.filters.mulai || payload.filters.tanggal, payload.filters.sampai || payload.filters.tanggal);
  } catch (err) {
    if (requestId !== loadRequest) return;
    showError(err.message || 'Gagal mengambil data kompulir.');
  } finally {
    if (requestId === loadRequest) setLoading(false);
  }
}

let sourceRequest = 0;
let detailRequest = 0;

function sourceDetailCacheKey(tanggal, level, key) {
  return `${tanggal}|${level}|${key}`;
}

async function loadSources(mulai, sampai) {
  if (!mulai || !els.sourceDetail) return;
  const rangeKey = `${mulai}|${sampai || mulai}`;
  if (state.sources && state.sourcesDate === rangeKey) {
    renderJumlahBoard();
    renderSourceTabs();
    loadSourceDetail(state.sourceKey);
    return;
  }
  const requestId = ++sourceRequest;
  renderJumlahBoard();
  els.sourceNote.textContent = 'Memuat ringkasan sumber…';
  els.sourceNav.innerHTML = '';
  els.sourceDetail.innerHTML = '<p class="empty">Mengambil ringkasan jumlah.</p>';
  els.sourceExport.disabled = true;
  try {
    const data = await readJson(await fetch(`/api/kompulir/sumber?${new URLSearchParams({
      mulai,
      sampai: sampai || mulai,
    })}`));
    if (requestId !== sourceRequest) return;
    state.sources = data;
    state.sourcesDate = rangeKey;
    state.range = { mulai, sampai: sampai || mulai };
    state.sourceDetails = new Map();
    state.sourceDetail = null;
    state.sourceSub = '';
    const current = (data.categories || []).find((item) => item.key === state.sourceKey);
    if (!current) {
      const first = (data.categories || []).find((item) => item.jumlah) || data.categories?.[0];
      state.sourceKey = first?.key || '';
      state.sourcePage = 1;
    }
    renderSourceTabs();
    renderJumlahBoard();
    if (state.payload) renderCharts(state.payload);
    loadSourceDetail(state.sourceKey);
  } catch (err) {
    if (requestId !== sourceRequest) return;
    state.sources = null;
    state.sourcesDate = '';
    state.sourceDetail = null;
    els.sourceNote.textContent = 'Rincian sumber gagal dimuat.';
    els.jumlahSub.textContent = 'Jumlah laporan gagal dimuat.';
    els.jumlahBoard.innerHTML = '';
    els.sourceNav.innerHTML = '';
    els.sourceDetail.innerHTML = `<p class="empty">${esc(err.message || 'Gagal mengambil rincian sumber.')}</p>`;
    els.sourceExport.disabled = true;
  }
}

async function loadSourceDetail(key) {
  if (!key || !state.sourcesDate) return;
  const level = currentLevel();
  const cacheKey = sourceDetailCacheKey(state.sourcesDate, level, key);
  const cached = state.sourceDetails.get(cacheKey);
  if (cached) {
    state.sourceDetail = cached;
    renderSourceDetail(cached);
    return;
  }
  const requestId = ++detailRequest;
  els.sourceDetail.innerHTML = '<p class="empty">Memuat baris kategori…</p>';
  els.sourceExport.disabled = true;
  try {
    const range = state.range || {};
    const data = await readJson(await fetch(`/api/kompulir/sumber/detail?${new URLSearchParams({
      mulai: range.mulai,
      sampai: range.sampai,
      level,
      kategori: key,
    })}`));
    if (requestId !== detailRequest || state.sourceKey !== key) return;
    state.sourceDetails.set(cacheKey, data.category);
    state.sourceDetail = data.category;
    renderSourceDetail(data.category);
  } catch (err) {
    if (requestId !== detailRequest) return;
    els.sourceDetail.innerHTML = `<p class="empty">${esc(err.message || 'Gagal mengambil baris kategori.')}</p>`;
    els.sourceExport.disabled = true;
  }
}

function sourceTabButton(category) {
  const pressed = category.key === state.sourceKey;
  const tone = visualFor(category.key).color;
  return `<button type="button" role="tab" data-source="${esc(category.key)}" aria-pressed="${pressed}" class="${category.jumlah ? '' : 'is-empty'}" style="--group:${tone}">
    <span>${esc(category.label)}</span>
    <em>${fmt(category.jumlah)}</em>
  </button>`;
}

function renderSourceTabs() {
  const categories = state.sources?.categories || [];
  const filled = categories.filter((item) => item.jumlah);
  const empty = categories.filter((item) => !item.jumlah);
  els.sourceNote.innerHTML = [
    state.periodLabel || formatDate(state.sources?.tanggal, 'long'),
    `${fmt(categories.length)} kategori`,
    `level ${currentLevel()}`,
  ].map((item) => `<span>${esc(item)}</span>`).join('');
  els.sourceNav.innerHTML = [
    filled.map(sourceTabButton).join(''),
    empty.length && filled.length ? '<i class="source-nav-gap" aria-hidden="true"></i>' : '',
    empty.map(sourceTabButton).join(''),
  ].join('');
  const active = els.sourceNav.querySelector('[aria-pressed="true"]');
  if (active) {
    const left = active.offsetLeft - 8;
    const right = left + active.offsetWidth + 16;
    if (left < els.sourceNav.scrollLeft) els.sourceNav.scrollLeft = left;
    else if (right > els.sourceNav.scrollLeft + els.sourceNav.clientWidth) {
      els.sourceNav.scrollLeft = right - els.sourceNav.clientWidth;
    }
  }
}

function renderSourceDetail(selected) {
  if (!selected) {
    els.sourceDetail.innerHTML = '<p class="empty">Pilih kategori.</p>';
    els.sourceExport.disabled = true;
    return;
  }
  const searched = sourceFilteredRows(selected);
  const narrowed = sourceSubFilter(selected, searched);
  const filtered = sourceSortedRows(selected, narrowed);
  const subBoard = sourceSubBoard(selected, searched);
  const pageSize = state.sourcePageSize;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (state.sourcePage > pages) state.sourcePage = pages;
  if (state.sourcePage < 1) state.sourcePage = 1;
  const start = (state.sourcePage - 1) * pageSize;
  const slice = filtered.slice(start, start + pageSize);
  const levelNote = currentLevel() === 'polda'
    ? 'Jumlah diakumulasi per polda'
    : 'Jumlah per polres';

  const head = selected.columns.map((col) => {
    const active = col.key === state.sourceSortKey;
    const arrow = active ? (state.sourceSortDir === 'asc' ? '↑' : '↓') : '';
    const sort = active ? (state.sourceSortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th class="${col.numeric ? 'num' : ''}" scope="col" aria-sort="${sort}"><button type="button" data-source-sort="${esc(col.key)}">${esc(col.label)} <span class="arrow">${arrow}</span></button></th>`;
  }).join('');
  const body = slice.length
    ? slice.map((row) => (
      `<tr>${selected.columns.map((col) => (
        `<td class="${col.numeric ? 'num' : ''}">${esc(sourceCellText(col, row[col.key]))}</td>`
      )).join('')}</tr>`
    )).join('')
    : `<tr><td class="empty-row" colspan="${selected.columns.length}">${state.sourceQuery.trim() ? 'Tidak ada baris yang cocok dengan pencarian.' : 'Tidak ada data pada tanggal ini.'}</td></tr>`;
  const totals = sourceColumnTotals(selected.columns, filtered);
  const labelIndex = selected.columns.findIndex((col) => !col.numeric);
  const foot = selected.columns.map((col, index) => {
    if (!col.numeric) {
      return `<td>${index === labelIndex ? 'Subtotal' : ''}</td>`;
    }
    return `<td class="num">${fmt(totals.get(col.key))}</td>`;
  }).join('');
  const countLabel = state.sourceQuery.trim()
    ? `${fmt(filtered.length)} dari ${fmt(selected.rows.length)} baris`
    : `${fmt(selected.rows.length)} baris`;
  const range = filtered.length
    ? `${fmt(start + 1)}–${fmt(start + slice.length)} dari ${fmt(filtered.length)}`
    : '0 baris';
  const pager = `<div class="pager source-pager">
    <button type="button" data-source-page="${state.sourcePage - 1}" ${state.sourcePage <= 1 ? 'disabled' : ''}>Sebelumnya</button>
    <span>${range}</span>
    <button type="button" data-source-page="${state.sourcePage + 1}" ${state.sourcePage >= pages ? 'disabled' : ''}>Berikutnya</button>
  </div>`;

  els.sourceDetail.innerHTML = `<article class="source-detail">
    <header>
      <h3>${esc(selected.label)}</h3>
      <span>${levelNote} · ${countLabel}</span>
    </header>
    ${subBoard}
    <div class="table-wrap source-scroll">
      <table>
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
        <tfoot><tr>${foot}</tr></tfoot>
      </table>
    </div>
    ${pager}
  </article>`;
  els.sourceExport.disabled = !filtered.length;
}

function exportSourceCsv() {
  const selected = state.sourceDetail;
  if (!selected || selected.key !== state.sourceKey) return;
  const rows = sourceSortedRows(selected, sourceSubFilter(selected, sourceFilteredRows(selected)));
  if (!rows.length) return;
  const header = selected.columns.map((col) => csvCell(col.label)).join(';');
  const body = rows.map((row) => selected.columns.map((col) => csvCell(sourceCellText(col, row[col.key]))).join(';')).join('\r\n');
  const subSummary = violationSubLines(selected, rows);
  const totals = sourceColumnTotals(selected.columns, rows);
  const labelIndex = selected.columns.findIndex((col) => !col.numeric);
  const totalRow = selected.columns.map((col, index) => csvCell(
    col.numeric ? fmt(totals.get(col.key)) : (index === labelIndex ? 'Subtotal' : '')
  )).join(';');
  const summaryBlock = subSummary.length
    ? `\r\n\r\n${['Kategori', 'Sub kategori', 'Jumlah'].map(csvCell).join(';')}\r\n${subSummary}`
    : '';
  const blob = new Blob([`\uFEFF${header}\r\n${body}\r\n${totalRow}${summaryBlock}`], { type: 'text/csv;charset=utf-8' });
  const slug = String(selected.key || 'sumber').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `sumber-${state.sourcesDate || 'tanggal'}-${currentLevel()}-${slug}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function sourceColumnTotals(columns, rows) {
  const totals = new Map();
  columns.forEach((col) => {
    if (!col.numeric) return;
    totals.set(col.key, rows.reduce((sum, row) => sum + (Number(row[col.key]) || 0), 0));
  });
  return totals;
}

function sourceCellText(column, raw) {
  if (raw == null || raw === '') return '—';
  return column.numeric ? fmt(raw) : String(raw);
}

function violationGroups(rows) {
  const groups = new Map();
  rows.forEach((row) => {
    const parent = String(row.kategori || '—').trim() || '—';
    const sub = String(row.sub_kategori || '—').trim() || '—';
    if (!groups.has(parent)) groups.set(parent, new Map());
    const bucket = groups.get(parent);
    bucket.set(sub, (bucket.get(sub) || 0) + (Number(row.jumlah_data) || 0));
  });
  return [...groups.entries()].map(([parent, subs]) => {
    const items = [...subs.entries()]
      .map(([name, jumlah]) => ({ name, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah || a.name.localeCompare(b.name, 'id'));
    return {
      parent,
      items,
      jumlah: items.reduce((sum, item) => sum + item.jumlah, 0),
      tilang: items.some((item) => item.name.toUpperCase() === 'TILANG'),
    };
  }).sort((a, b) => Number(b.tilang) - Number(a.tilang) || b.jumlah - a.jumlah || a.parent.localeCompare(b.parent, 'id'));
}

function sourceSubFilter(category, rows) {
  if (category.key !== 'VIOLATION' || !state.sourceSub) return rows;
  const splitAt = state.sourceSub.indexOf('\u0001');
  if (splitAt < 0) return rows;
  const parent = state.sourceSub.slice(0, splitAt);
  const sub = state.sourceSub.slice(splitAt + 1);
  return rows.filter((row) => (
    (String(row.kategori || '—').trim() || '—') === parent
    && (String(row.sub_kategori || '—').trim() || '—') === sub
  ));
}

function sourceSubBoard(category, rows) {
  if (category.key !== 'VIOLATION') return '';
  const groups = violationGroups(rows);
  if (!groups.length) return '';
  return `<div class="subcat-board" aria-label="Jumlah per sub kategori">${groups.map((group) => `
    <section class="subcat-group">
      <header><b>${esc(group.parent)}</b><span>${fmt(group.jumlah)}</span></header>
      <div class="subcat-list">${group.items.map((item) => {
        const key = `${group.parent}\u0001${item.name}`;
        const pressed = state.sourceSub === key;
        const report = item.name.toUpperCase() === 'TILANG' ? '<em>laporan</em>' : '';
        return `<button type="button" data-subparent="${esc(group.parent)}" data-subcat="${esc(item.name)}" aria-pressed="${pressed}">
          <span>${esc(item.name)}${report}</span><strong>${fmt(item.jumlah)}</strong>
        </button>`;
      }).join('')}</div>
    </section>`).join('')}</div>`;
}

function violationSubLines(category, rows) {
  if (category.key !== 'VIOLATION') return '';
  return violationGroups(rows).flatMap((group) => group.items.map((item) => (
    [group.parent, item.name, fmt(item.jumlah)].map(csvCell).join(';')
  ))).join('\r\n');
}

function sourceFilteredRows(category) {
  const query = state.sourceQuery.trim().toLowerCase();
  if (!query) return category.rows;
  return category.rows.filter((row) => category.columns.some((column) => (
    sourceCellText(column, row[column.key]).toLowerCase().includes(query)
  )));
}

function sourceSortedRows(category, rows) {
  const column = category.columns.find((item) => item.key === state.sourceSortKey)
    || category.columns.find((item) => item.key === 'polda')
    || category.columns[0];
  if (!column) return rows;
  state.sourceSortKey = column.key;
  const dir = state.sourceSortDir === 'asc' ? 1 : -1;
  return rows.slice().sort((a, b) => {
    if (column.numeric) return ((Number(a[column.key]) || 0) - (Number(b[column.key]) || 0)) * dir;
    return String(a[column.key] ?? '').localeCompare(String(b[column.key] ?? ''), 'id', {
      numeric: true,
      sensitivity: 'base',
    }) * dir;
  });
}

function paintCompare(line, label, value, trend, comparing, caption, current, previous) {
  line.hidden = !comparing;
  if (!comparing) return;
  const note = compareNote(current, previous);
  label.textContent = `Dibanding ${caption}`;
  value.textContent = fmt(previous);
  trend.textContent = note;
  trend.className = compareTone(note);
}

function renderSummary(payload) {
  const { summary, filters } = payload;
  const entitas = summary.entitas || 0;
  const comparing = isComparing(payload);
  const previous = Number(payload.comparison?.previous) || 0;

  paintCount(els.kpiTotal, summary.total_rows);
  paintCount(els.kpiSudah, summary.sudah);
  els.kpiBelumLabel.textContent = 'Belum kompulir';
  paintCount(els.kpiBelum, summary.belum);
  els.kpiTotalNote.textContent = `${fmt(summary.wilayah)} ${filters.level}`;
  els.kpiSudahNote.textContent = `${formatPercent(summary.sudah, entitas)} dari ${fmt(entitas)} entitas`;
  els.kpiBelumNote.textContent = `${formatPercent(summary.belum, entitas)} dari ${fmt(entitas)} entitas`;
  setMeter('meter-sudah', summary.sudah, entitas);
  setMeter('meter-belum', summary.belum, entitas);
  fillMeter(document.querySelector('.kpi.total .meter i'));

  const kategoriLabel = filters.kategori === 'ALL' ? 'semua kategori' : displayCategory(filters.kategori);
  const span = filters.label || formatDate(filters.tanggal, 'long');
  els.result.textContent = `${span} · ${kategoriLabel} · level ${filters.level} · ${fmt(summary.wilayah)} wilayah · ${fmt(entitas)} entitas`;
  renderEntitasHelp(payload);
  paintCompare(els.compareLine, els.compareLabel, els.compareValue, els.compareTrend, comparing, filters.pembandingLabel, summary.total_rows, previous);
  paintCompare(
    els.compareSudah,
    els.compareSudahLabel,
    els.compareSudahValue,
    els.compareSudahTrend,
    comparing,
    filters.pembandingLabel,
    summary.sudah,
    Number(payload.comparison?.previousSudah) || 0,
  );
  paintCompare(
    els.compareBelum,
    els.compareBelumLabel,
    els.compareBelumValue,
    els.compareBelumTrend,
    comparing,
    filters.pembandingLabel,
    summary.belum,
    Number(payload.comparison?.previousBelum) || 0,
  );
  if (els.reportBtn) {
    const names = { harian: 'harian', bulanan: 'bulanan', semester: 'semester', tahunan: 'tahunan' };
    els.reportBtn.title = `Laporan ${names[filters.periode] || 'harian'} seluruh kategori pada level Polda.`;
  }
}

function renderEntitasHelp(payload) {
  const { summary, filters } = payload;
  const entitas = summary.entitas || 0;
  const wilayah = summary.wilayah || 0;
  const kategoriCount = (payload.by_kategori || []).length;
  const levelName = filters.level === 'polda' ? 'Polda' : 'Polres';
  const exact = kategoriCount > 0 && wilayah * kategoriCount === entitas;
  const formula = exact
    ? `Angka ini sama dengan ${fmt(wilayah)} wilayah × ${fmt(kategoriCount)} kategori = ${fmt(entitas)}.`
    : `Daftar ini memuat ${fmt(wilayah)} wilayah dan ${fmt(kategoriCount)} kategori, sehingga entitas berjumlah ${fmt(entitas)}.`;
  els.entitasHelp.hidden = entitas === 0;
  els.entitasHelp.setAttribute('aria-label', 'Penjelasan jumlah entitas');
  els.entitasPop.textContent = `Satu entitas adalah satu pasangan ${levelName} dan satu kategori, termasuk yang belum terisi. ${formula} Dari jumlah itu, ${fmt(summary.sudah)} sudah terisi (${formatPercent(summary.sudah, entitas)}) dan ${fmt(summary.belum)} belum (${formatPercent(summary.belum, entitas)}).`;
}

function compareTone(text) {
  if (text.startsWith('▲') || text === 'baru') return 'up';
  if (text.startsWith('▼')) return 'down';
  return 'flat';
}

function setMeter(id, part, total) {
  const bar = document.getElementById(id);
  if (!bar) return;
  const pct = total ? (part / total) * 100 : 0;
  const live = part > 0;
  bar.style.width = live ? `${pct}%` : '0%';
  bar.style.minWidth = live ? '6px' : '0px';
  fillMeter(bar);
}

function categoryBarCount(item) {
  const key = String(item.kategori || '').toUpperCase();
  if (key === 'ACCIDENT') return Number(item.sudah) || 0;
  return item.total_rows;
}

function barSeries(payload) {
  if (payload.chart_mode === 'kategori') {
    return payload.by_kategori.map((item) => ({
      label: displayCategory(item.kategori),
      total_rows: categoryBarCount(item),
      action: 'kategori',
      value: item.kategori,
    })).sort((a, b) => b.total_rows - a.total_rows || a.label.localeCompare(b.label, 'id'));
  }

  const items = payload.by_wilayah.map((item) => ({
    label: item.nama,
    total_rows: item.total_rows,
    action: 'wilayah',
    value: item.nama.includes(' · ') ? item.nama.split(' · ')[0] : item.nama,
  }));
  return items.slice(0, 12);
}

function chartLines(label) {
  const text = String(label || '—');
  const [head, tail] = text.split(' · ');
  const name = (head || '—').trim();
  const parent = (tail || '').trim();
  if (!parent || name.toUpperCase().includes(parent.toUpperCase())) return name;
  return [name, parent];
}

function barColor(item) {
  if (!item?.total_rows) return PALETTE.zero;
  if (!item?.action) return PALETTE.zero;
  const selected = item.action === 'wilayah'
    && state.query.trim().toLowerCase() === String(item.value).toLowerCase();
  if (selected) return PALETTE.marka;
  const visual = window.categoryVisual?.(els.kategori.value);
  return visual?.color || PALETTE.primary;
}

function renderCharts(payload) {
  const series = barSeries(payload);
  state.barSeries = series;
  const useKategori = payload.chart_mode === 'kategori';
  const hasSeries = series.length > 0;

  els.chartTitle.textContent = useKategori
    ? 'Total baris per kategori'
    : `Total baris per ${payload.filters.level === 'polda' ? 'Polda' : 'Polres'}`;
  const barisHelp = document.getElementById('baris-help');
  if (barisHelp) {
    barisHelp.hidden = !useKategori;
    if (!useKategori) closeSectionHelp(barisHelp);
  }
  const wilayahCount = payload.by_wilayah?.length || series.length;
  const omitted = !useKategori ? Math.max(0, wilayahCount - series.length) : 0;
  const zeroCount = useKategori ? series.filter((item) => !item.total_rows).length : 0;
  els.chartSub.textContent = useKategori
    ? `Klik kartu untuk menyaring${zeroCount ? ` · ${fmt(zeroCount)} kategori bernilai 0` : ''}`
    : omitted
      ? `Klik batang untuk menyaring tabel. ${fmt(series.length)} tertinggi dari ${fmt(wilayahCount)} ${payload.filters.level}`
      : `Klik batang untuk menyaring tabel per ${payload.filters.level}`;

  els.barBox.hidden = !hasSeries;
  els.chartEmpty.hidden = hasSeries;
  els.barBox.classList.toggle('is-tiles', useKategori && hasSeries);
  els.barBox.classList.toggle('is-rank', !useKategori && hasSeries);
  document.getElementById('chart-bar').hidden = useKategori || !hasSeries;
  const catLegend = document.getElementById('cat-legend');
  if (!hasSeries) {
    els.catBoard.hidden = true;
    if (catLegend) catLegend.hidden = true;
    if (state.charts.bar) releaseChart('bar');
  } else if (useKategori) {
    if (state.charts.bar) releaseChart('bar');
    els.catBoard.hidden = false;
    renderCatBoard(series);
  } else {
    els.catBoard.hidden = true;
    els.catBoard.innerHTML = '';
    if (catLegend) catLegend.hidden = true;
    drawBar(series);
  }

  const sudah = payload.summary.sudah;
  const belum = payload.summary.belum;
  const total = sudah + belum;
  els.statusTitle.textContent = 'Status kompulir';
  els.statusSub.textContent = 'Klik irisan atau daftar untuk menyaring tabel';
  els.statusCaption.textContent = 'sudah';
  els.legendSudahLabel.innerHTML = '<i class="swatch sudah"></i> Sudah';
  els.legendBelumLabel.innerHTML = '<i class="swatch belum"></i> Belum';
  els.donutLayout.hidden = total === 0;
  els.statusEmpty.hidden = total !== 0;
  els.legendSudah.textContent = total ? `${fmt(sudah)} · ${formatPercent(sudah, total)}` : fmt(sudah);
  els.legendBelum.textContent = total ? `${fmt(belum)} · ${formatPercent(belum, total)}` : fmt(belum);
  if (els.legendTotal) els.legendTotal.textContent = fmt(total);
  els.statusRate.textContent = total ? formatPercent(sudah, total) : '—';

  if (total > 0) drawStatus(sudah, belum);
  else if (state.charts.status) {
    releaseChart('status');
  }
}

async function onBarClick(item) {
  if (!item?.action) return;
  if (item.action === 'kategori') {
    els.kategori.value = els.kategori.value === item.value ? '' : item.value;
    state.query = '';
    els.search.value = '';
    await load({ refresh: false });
  } else {
    const same = state.query.trim().toLowerCase() === String(item.value).toLowerCase();
    state.query = same ? '' : item.value;
    els.search.value = state.query;
    state.page = 1;
    renderTable();
    paintBarActive();
  }
}

function reportJumlah(item) {
  if (item?.laporan != null) return Number(item.laporan) || 0;
  return Number(item?.jumlah) || 0;
}

function helpText(template, values) {
  return String(template || '').replace(/\{(\w+)\}/g, (match, key) => values[key] || match);
}

function jumlahContext() {
  const sampai = state.range?.sampai || state.payload?.filters?.sampai || state.payload?.filters?.tanggal || '';
  return {
    acuan: formatDate(sampai, 'long'),
    tahun: sampai.slice(0, 4) || '—',
    periode: state.periodLabel || formatDate(sampai, 'long'),
  };
}

function lastUpdateText(item, help) {
  const min = item.last_update?.min || '';
  const max = item.last_update?.max || '';
  if (!max) return '';
  if (help.snapshot && min && min !== max) {
    return `Last update: ${formatDate(min, 'long')} – ${formatDate(max, 'long')}. Tanggal terlama dan terbaru yang dipakai antar Polres.`;
  }
  return `Last update: ${formatDate(max, 'long')}.`;
}

const STATUS_LOKASI = ['BLACKSPOT', 'TROUBLESPOT'];
function helpButton(key, label) {
  return `<button type="button" class="jumlah-help" data-help="${esc(key)}" aria-expanded="false" aria-controls="jumlah-pop" aria-label="Penjelasan ${esc(label)}">?</button>`;
}

function statusLines(status) {
  const rows = [
    ['Active', status.active, 'is-active'],
    ['Non Active', status.non_active, 'is-idle'],
    ['Invalid', status.invalid, 'is-invalid'],
  ];
  return `<ul class="jumlah-split">${rows.map(([label, value, tone]) => (
    `<li class="${tone}"><span>${label}</span><b>${fmt(value)}</b></li>`
  )).join('')}</ul>`;
}

function statusMeter(status) {
  const parts = [
    ['is-active', Number(status.active) || 0],
    ['is-idle', Number(status.non_active) || 0],
    ['is-invalid', Number(status.invalid) || 0],
  ];
  return `<div class="status-meter" aria-hidden="true">${parts.map(([tone, value]) => (
    `<i class="${tone}" style="flex-grow:${value}"></i>`
  )).join('')}</div>`;
}

function visualFor(key) {
  if (window.categoryVisual) return window.categoryVisual(key);
  return { id: 'lainnya', label: 'Lainnya', color: '#6B7280', order: 99, icon: '' };
}

function fillGroupLegend(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const groups = window.CATEGORY_GROUP_LIST || [];
  target.hidden = groups.length === 0;
  target.innerHTML = groups.map((group) => (
    `<li><i style="background:${group.color}" aria-hidden="true"></i>${esc(group.label)}</li>`
  )).join('');
}

function byGroupThenValue(a, b, valueOf) {
  return visualFor(a.key || a.value).order - visualFor(b.key || b.value).order
    || valueOf(b) - valueOf(a)
    || String(a.label || '').localeCompare(String(b.label || ''), 'id');
}

function categoryMark(key) {
  const visual = visualFor(key);
  return `<span class="cat-mark" style="--group:${visual.color}" aria-hidden="true">${visual.icon}</span>`;
}

function renderJumlahBoard() {
  closeJumlahHelp();
  const categories = state.sources?.categories || [];
  if (!categories.length) {
    els.jumlahSub.textContent = 'Nilai Jumlah pada unduh laporan';
    els.jumlahBoard.innerHTML = '<p class="empty">Memuat jumlah laporan…</p>';
    return;
  }
  const context = jumlahContext();
  const items = categories.map((item) => ({
    ...item,
    label: displayCategory(item.key),
    value: reportJumlah(item),
  }));
  const statusItems = STATUS_LOKASI.map((key) => items.find((item) => item.key === key) || {
    key,
    label: displayCategory(key),
    value: 0,
    status: { active: 0, non_active: 0, invalid: 0 },
  });
  const present = new Set(items.map((item) => item.key));
  statusItems.forEach((item) => {
    if (!present.has(item.key)) items.push(item);
  });
  items.sort((a, b) => byGroupThenValue(a, b, (item) => item.value));
  const filledCount = items.filter((item) => item.value).length;
  const selected = els.kategori.value;
  els.jumlahSub.textContent = `${fmt(filledCount)} kategori terisi · ${context.periode}`;
  fillGroupLegend('jumlah-legend');
  const kpi = (item) => {
    const help = window.CATEGORY_HELP?.[item.key] || {};
    const on = selected === item.key;
    const visual = visualFor(item.key);
    const quiet = !item.value;
    return `<article class="jumlah-card is-kpi${quiet ? ' is-zero' : ''}${on ? ' is-on' : ''}" style="--group:${visual.color}">
      <div class="jumlah-top">
        ${categoryMark(item.key)}
        <button type="button" class="jumlah-pick" data-cat="${esc(item.key)}" title="${esc(item.label)}">${esc(item.label)}</button>
        ${helpButton(item.key, item.label)}
      </div>
      <button type="button" class="jumlah-figure" data-cat="${esc(item.key)}">
        <b>${fmt(item.value)}</b>
        <span>${esc(help.unit || 'data')}</span>
      </button>
    </article>`;
  };
  const statusCard = (item) => {
    const help = window.CATEGORY_HELP?.[item.key] || {};
    const on = selected === item.key;
    const visual = visualFor(item.key);
    const status = item.status || { active: 0, non_active: 0, invalid: 0 };
    return `<article class="jumlah-card is-status${on ? ' is-on' : ''}" style="--group:${visual.color}">
      <div class="jumlah-top">
        ${categoryMark(item.key)}
        <button type="button" class="jumlah-pick" data-cat="${esc(item.key)}" title="${esc(item.label)}">${esc(item.label)}</button>
        ${helpButton(item.key, item.label)}
      </div>
      <button type="button" class="jumlah-figure" data-cat="${esc(item.key)}">
        <b>${fmt(item.value)}</b>
        <span>${esc(help.unit || 'data')}</span>
      </button>
      ${statusMeter(status)}
      ${statusLines(status)}
    </article>`;
  };
  els.jumlahBoard.innerHTML = `<div class="jumlah-kpis">${items.map((item) => (
    STATUS_LOKASI.includes(item.key) ? statusCard(item) : kpi(item)
  )).join('')}</div>`;
}

function closeJumlahHelp() {
  const pop = document.getElementById('jumlah-pop');
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  pop.innerHTML = '';
  document.querySelectorAll('.jumlah-help[aria-expanded="true"]').forEach((button) => {
    button.setAttribute('aria-expanded', 'false');
  });
}

function placeJumlahHelp(button) {
  const pop = document.getElementById('jumlah-pop');
  const rect = button.getBoundingClientRect();
  const width = pop.offsetWidth;
  const height = pop.offsetHeight;
  let left = rect.right - width;
  let top = rect.bottom + 6;
  left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
  if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 6);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

function openJumlahHelp(button) {
  const key = button.dataset.help;
  const item = (state.sources?.categories || []).find((entry) => entry.key === key);
  const help = window.CATEGORY_HELP?.[key];
  const pop = document.getElementById('jumlah-pop');
  if (!item || !help || !pop) return;
  const context = jumlahContext();
  const value = reportJumlah(item);
  const empty = value ? '' : `<p>${help.snapshot
    ? `Belum ada inputan pada tahun ${esc(context.tahun)} sampai ${esc(context.acuan)}.`
    : `Belum ada inputan pada periode ${esc(context.periode)}.`}</p>`;
  const update = lastUpdateText(item, help);
  document.querySelectorAll('.jumlah-help[aria-expanded="true"]').forEach((open) => {
    if (open !== button) open.setAttribute('aria-expanded', 'false');
  });
  button.setAttribute('aria-expanded', 'true');
  pop.innerHTML = `<strong>${esc(item.label || key)}</strong>
    <p>${esc(help.definition || '')}</p>
    <p>${esc(helpText(help.method, context))}</p>
    ${empty}
    ${update ? `<p>${esc(update)}</p>` : ''}`;
  pop.hidden = false;
  placeJumlahHelp(button);
}

function renderCatBoard(series) {
  fillGroupLegend('cat-legend');
  const selected = els.kategori.value;
  const ordered = series.slice().sort((a, b) => byGroupThenValue(a, b, (item) => item.total_rows));
  const tile = (item) => {
    const on = selected === item.value;
    const zero = !item.total_rows;
    const visual = visualFor(item.value);
    return `<button type="button" class="cat-tile${zero ? ' is-zero' : ''}${on ? ' is-on' : ''}" data-cat="${esc(item.value)}" title="${esc(item.label)}" style="--group:${visual.color}">
      ${categoryMark(item.value)}
      <span>${esc(item.label)}</span>
      <b>${fmt(item.total_rows)}</b>
    </button>`;
  };
  els.catBoard.innerHTML = `<div class="cat-filled">${ordered.map(tile).join('')}</div>`;
}

function paintBarActive() {
  const chart = state.charts.bar;
  if (!chart || !state.barSeries) return;
  chart.data.datasets[0].backgroundColor = state.barSeries.map(barColor);
  chart.update('none');
}

function paintStatusChart() {
  const chart = state.charts.status;
  if (!chart) return;
  chart.update('none');
}

function releaseChart(key) {
  const chart = state.charts[key];
  state.charts[key] = null;
  if (!chart) return;
  try { chart.stop(); } catch (err) { /* animasi yang sedang jalan diabaikan */ }
  try { chart.destroy(); } catch (err) { /* canvas tetap dipakai untuk grafik baru */ }
}

function drawBar(series) {
  if (!window.Chart) return;
  releaseChart('bar');
  state.charts.bar = new Chart(document.getElementById('chart-bar'), {
    type: 'bar',
    data: {
      labels: series.map((item) => item.label),
      datasets: [{
        label: 'Total baris',
        data: series.map((item) => item.total_rows),
        backgroundColor: series.map(barColor),
        borderRadius: 6,
        maxBarThickness: 16,
        categoryPercentage: 0.7,
        barPercentage: 0.9,
      }],
    },
    plugins: [{
      id: 'barValue',
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        const meta = chart.getDatasetMeta(0);
        ctx.save();
        ctx.fillStyle = PALETTE.ink;
        ctx.font = '600 13px "Barlow Semi Condensed", "Arial Narrow", sans-serif';
        ctx.textBaseline = 'middle';
        meta.data.forEach((bar, index) => {
          ctx.fillText(fmt(chart.data.datasets[0].data[index]), bar.x + 8, bar.y);
        });
        ctx.restore();
      },
    }],
    options: {
      indexAxis: 'y',
      maintainAspectRatio: false,
      layout: { padding: { right: 28, top: 4, bottom: 0 } },
      animation: reduceMotion ? false : { duration: 700 },
      interaction: { mode: 'nearest', axis: 'y', intersect: false },
      onHover(event, elements) {
        const item = elements.length ? series[elements[0].index] : null;
        event.native.target.style.cursor = item?.action ? 'pointer' : 'default';
      },
      onClick(event, _elements, chart) {
        const hits = chart.getElementsAtEventForMode(
          event,
          'nearest',
          { intersect: false, axis: 'y' },
          false
        );
        if (hits.length) setTimeout(() => onBarClick(series[hits[0].index]), 0);
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${fmt(ctx.parsed.x)} baris`,
          },
        },
      },
      scales: {
        x: {
          grace: '12%',
          grid: { color: PALETTE.line },
          border: { display: false },
          ticks: {
            callback: (value) => fmt(value),
            maxTicksLimit: 6,
            color: PALETTE.muted,
            font: { family: '"Barlow Semi Condensed", "Arial Narrow", sans-serif', size: 12, weight: 600 },
          },
        },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            autoSkip: false,
            padding: 10,
            crossAlign: 'far',
            color: PALETTE.ink,
            font: {
              family: '"Inter", "Segoe UI", sans-serif',
              size: 12,
              lineHeight: 1.15,
            },
            callback(value) {
              return chartLines(this.getLabelForValue(value));
            },
          },
        },
      },
    },
  });
}

function drawStatus(sudah, belum) {
  if (!window.Chart) return;
  releaseChart('status');
  state.charts.status = new Chart(document.getElementById('chart-status'), {
    type: 'doughnut',
    data: {
      labels: ['Sudah', 'Belum'],
      datasets: [{
        data: [sudah, belum],
        backgroundColor: [PALETTE.sudah, PALETTE.belumSlice],
        hoverBackgroundColor: [PALETTE.sudah, '#6F685C'],
        borderColor: PALETTE.card,
        borderWidth: 0,
        spacing: 2,
        hoverOffset: reduceMotion ? 0 : 8,
      }],
    },
    options: {
      cutout: '62%',
      maintainAspectRatio: false,
      animation: reduceMotion ? false : { animateRotate: true, animateScale: false, duration: 700 },
      onHover(event, elements) {
        event.native.target.style.cursor = elements.length ? 'pointer' : 'default';
      },
      onClick(_event, elements) {
        if (!elements.length) return;
        const label = String(state.charts.status.data.labels[elements[0].index] || '').toLowerCase();
        setTimeout(() => {
          state.status = state.status === label ? 'all' : label;
          state.page = 1;
          renderTable();
        }, 0);
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${fmt(ctx.parsed)} entitas`,
          },
        },
      },
    },
  });
}

function matchedRows() {
  const rows = state.payload?.rows || [];
  const query = state.query.trim().toLowerCase();
  if (!query) return rows;
  return rows.filter((row) => [row.tanggal, row.polda, row.polres, row.kategori, categoryLabel(row.kategori), displayCategory(row.kategori), row.status_kompulir]
    .some((value) => String(value ?? '').toLowerCase().includes(query)));
}

function visibleRows() {
  const matched = matchedRows();
  const filtered = state.status === 'all'
    ? matched
    : matched.filter((row) => row.status_kompulir === state.status);
  return sortedRows(filtered);
}

const EXPORT_COLUMNS = [
  ['tanggal', 'Tanggal'],
  ['polda', 'Polda'],
  ['polres', 'Polres'],
  ['kategori', 'Kategori'],
  ['total_rows', 'Total baris'],
  ['status_kompulir', 'Status'],
];

function csvCell(value) {
  const text = value == null ? '' : String(value);
  if (/[;"\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function exportCsv() {
  const rows = visibleRows();
  if (!rows.length) return;

  const header = EXPORT_COLUMNS.map(([, label]) => csvCell(label)).join(';');
  const body = rows.map((row) => EXPORT_COLUMNS.map(([key]) => csvCell(
    key === 'kategori' ? categoryLabel(row[key]) : (row[key] ?? '')
  )).join(';')).join('\r\n');
  const blob = new Blob([`\uFEFF${header}\r\n${body}`], { type: 'text/csv;charset=utf-8' });
  const filters = state.payload?.filters || {};
  const kategori = String(filters.kategori || 'ALL')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `kompulir-${filters.tanggal || 'tanggal'}-${filters.level || state.level}-${kategori}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function sortedRows(rows) {
  const dir = state.sortDir === 'asc' ? 1 : -1;
  const key = state.sortKey;
  return rows.slice().sort((a, b) => {
    if (key === 'total_rows') return (a.total_rows - b.total_rows) * dir;
    return String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'id', {
      numeric: true,
      sensitivity: 'base',
    }) * dir;
  });
}

function renderTable() {
  const matched = matchedRows();
  const sudah = matched.filter((row) => row.status_kompulir === 'sudah').length;
  const belum = matched.filter((row) => row.status_kompulir === 'belum').length;
  els.countAll.textContent = fmt(matched.length);
  els.countSudah.textContent = fmt(sudah);
  els.countBelum.textContent = fmt(belum);

  document.querySelectorAll('[data-status]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.status === state.status));
  });

  const visible = visibleRows();
  const pages = Math.max(1, Math.ceil(visible.length / state.pageSize));
  if (state.page > pages) state.page = pages;
  const start = (state.page - 1) * state.pageSize;
  const slice = visible.slice(start, start + state.pageSize);

  if (!state.payload) {
    els.range.textContent = 'Menunggu data.';
  } else if (!visible.length) {
    els.range.textContent = 'Tidak ada baris pada saringan ini.';
  } else {
    els.range.textContent = `Menampilkan ${fmt(start + 1)}–${fmt(start + slice.length)} dari ${fmt(visible.length)}`;
  }

  els.tbody.innerHTML = slice.length
    ? slice.map((row) => {
      const status = String(row.status_kompulir || '').toLowerCase();
      const badgeClass = status === 'sudah' || status === 'belum' ? `badge badge-${status}` : 'badge';
      return `<tr>
        <td>${esc(formatDate(row.tanggal))}</td>
        <td class="clip" title="${esc(row.polda)}">${esc(row.polda || '—')}</td>
        <td class="clip" title="${esc(row.polres)}">${esc(row.polres || '—')}</td>
        <td class="clip" title="${esc(displayCategory(row.kategori))}">${esc(displayCategory(row.kategori))}</td>
        <td class="num">${fmt(row.total_rows)}</td>
        <td><span class="${badgeClass}">${esc(status || '—')}</span></td>
      </tr>`;
    }).join('')
    : '<tr><td class="empty-row" colspan="6">Tidak ada baris yang cocok dengan pencarian atau filter status.</td></tr>';

  els.exportBtn.disabled = !visible.length;

  renderSortIndicators();
  renderPager(pages);
  paintBarActive();
  paintStatusChart();
}

function renderSortIndicators() {
  document.querySelectorAll('[data-sort]').forEach((button) => {
    const active = button.dataset.sort === state.sortKey;
    const th = button.closest('th');
    th.setAttribute('aria-sort', active ? (state.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
    button.querySelector('.arrow').textContent = active ? (state.sortDir === 'asc' ? '↑' : '↓') : '';
  });
}

function renderPager(pages) {
  if (!state.payload || pages <= 1) {
    els.pager.innerHTML = '';
    return;
  }

  const buttons = [`<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''}>Sebelumnya</button>`];
  const width = 5;
  let from = Math.max(1, state.page - 2);
  let to = Math.min(pages, from + width - 1);
  from = Math.max(1, to - width + 1);
  for (let page = from; page <= to; page += 1) {
    buttons.push(`<button type="button" data-page="${page}" ${page === state.page ? 'aria-current="page"' : ''}>${page}</button>`);
  }
  buttons.push(`<button type="button" data-page="${state.page + 1}" ${state.page === pages ? 'disabled' : ''}>Berikutnya</button>`);
  els.pager.innerHTML = buttons.join('');
}

els.form.addEventListener('submit', (event) => {
  event.preventDefault();
  load({ refresh: true });
});

function closeSectionHelp(button) {
  if (!button) return;
  const pop = document.getElementById(button.getAttribute('aria-controls'));
  if (pop) pop.hidden = true;
  button.setAttribute('aria-expanded', 'false');
}

function placeSectionHelp(button) {
  const pop = document.getElementById(button.getAttribute('aria-controls'));
  if (!pop) return;
  const rect = button.getBoundingClientRect();
  const width = pop.offsetWidth;
  const height = pop.offsetHeight;
  let left = rect.left;
  let top = rect.bottom + 6;
  left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
  if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 6);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

function toggleSectionHelp(button) {
  const pop = document.getElementById(button.getAttribute('aria-controls'));
  if (!pop) return;
  const willOpen = pop.hidden;
  document.querySelectorAll('.section-help').forEach((item) => {
    if (item !== button) closeSectionHelp(item);
  });
  pop.hidden = !willOpen;
  button.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) placeSectionHelp(button);
}

els.entitasHelp.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = els.entitasPop.hidden;
  els.entitasPop.hidden = !open;
  els.entitasHelp.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.section-help').forEach((button) => {
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleSectionHelp(button);
  });
});

document.addEventListener('click', (event) => {
  if (!els.entitasPop.hidden) {
    if (!event.target.closest('#entitas-pop') && !event.target.closest('#entitas-help')) {
      els.entitasPop.hidden = true;
      els.entitasHelp.setAttribute('aria-expanded', 'false');
    }
  }
  const pop = document.getElementById('jumlah-pop');
  if (pop && !pop.hidden && !event.target.closest('#jumlah-pop') && !event.target.closest('.jumlah-help')) {
    closeJumlahHelp();
  }
  if (!event.target.closest('.section-pop') && !event.target.closest('.section-help')) {
    document.querySelectorAll('.section-help').forEach(closeSectionHelp);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!els.entitasPop.hidden) {
    els.entitasPop.hidden = true;
    els.entitasHelp.setAttribute('aria-expanded', 'false');
  }
  closeJumlahHelp();
  document.querySelectorAll('.section-help').forEach(closeSectionHelp);
});

window.addEventListener('resize', () => {
  const open = document.querySelector('.jumlah-help[aria-expanded="true"]');
  if (open) placeJumlahHelp(open);
  const sectionHelp = document.querySelector('.section-help[aria-expanded="true"]');
  if (sectionHelp) placeSectionHelp(sectionHelp);
  placeSegments();
});

function onCategoryTile(event) {
  const button = event.target.closest('[data-cat]');
  if (!button) return;
  onBarClick({ action: 'kategori', value: button.dataset.cat });
}

els.catBoard.addEventListener('click', onCategoryTile);
els.jumlahBoard.addEventListener('click', (event) => {
  const help = event.target.closest('.jumlah-help');
  if (help) {
    event.preventDefault();
    event.stopPropagation();
    if (help.getAttribute('aria-expanded') === 'true') closeJumlahHelp();
    else openJumlahHelp(help);
    return;
  }
  onCategoryTile(event);
});

els.tanggal.addEventListener('change', () => {
  rememberAnchor(els.tanggal.value);
  load({ refresh: false });
});
els.bulan.addEventListener('change', () => load({ refresh: false }));
els.semesterHalf.addEventListener('change', () => load({ refresh: false }));
els.semesterYear.addEventListener('change', () => load({ refresh: false }));
els.tahun.addEventListener('change', () => load({ refresh: false }));
els.kategori.addEventListener('change', () => load({ refresh: false }));

document.querySelectorAll('[data-level]').forEach((button) => {
  button.addEventListener('click', () => {
    state.level = button.dataset.level;
    document.querySelectorAll('[data-level]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    placeSegments();
    load({ refresh: false });
  });
});

document.querySelectorAll('[data-periode]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const anchor = anchorDate() || state.today;
    document.querySelectorAll('[data-periode]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    rememberAnchor(anchor);
    syncPeriodControls();
    placeSegments();
    state.status = 'all';
    load({ refresh: false });
  });
});

let searchTimer = 0;
els.search.addEventListener('input', () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    state.query = els.search.value;
    state.page = 1;
    renderTable();
  }, 120);
});

document.querySelectorAll('[data-status]').forEach((button) => {
  button.addEventListener('click', () => {
    state.status = button.dataset.status;
    state.page = 1;
    renderTable();
    paintStatusChart();
  });
});

document.querySelector('thead').addEventListener('click', (event) => {
  const button = event.target.closest('[data-sort]');
  if (!button) return;
  const key = button.dataset.sort;
  if (state.sortKey === key) {
    state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    state.sortKey = key;
    state.sortDir = key === 'total_rows' ? 'desc' : 'asc';
  }
  state.page = 1;
  renderTable();
});

els.exportBtn.addEventListener('click', exportCsv);

let sourceSearchTimer = 0;
els.sourceSearch.addEventListener('input', () => {
  window.clearTimeout(sourceSearchTimer);
  sourceSearchTimer = window.setTimeout(() => {
    state.sourceQuery = els.sourceSearch.value;
    state.sourcePage = 1;
    if (state.sourceDetail) renderSourceDetail(state.sourceDetail);
  }, 120);
});

els.sourcePageSize.addEventListener('change', () => {
  state.sourcePageSize = Number(els.sourcePageSize.value) || 25;
  state.sourcePage = 1;
  if (state.sourceDetail) renderSourceDetail(state.sourceDetail);
});

els.sourceExport.addEventListener('click', exportSourceCsv);

els.sourcePanel = document.getElementById('source-panel');
els.sourcePanel.addEventListener('click', (event) => {
  const subBtn = event.target.closest('[data-subcat]');
  if (subBtn) {
    const next = `${subBtn.dataset.subparent}\u0001${subBtn.dataset.subcat}`;
    state.sourceSub = state.sourceSub === next ? '' : next;
    state.sourcePage = 1;
    if (state.sourceDetail) renderSourceDetail(state.sourceDetail);
    return;
  }
  const categoryBtn = event.target.closest('[data-source]');
  if (categoryBtn) {
    state.sourceKey = categoryBtn.dataset.source;
    state.sourceSub = '';
    state.sourcePage = 1;
    renderSourceTabs();
    loadSourceDetail(state.sourceKey);
    return;
  }
  const sortBtn = event.target.closest('[data-source-sort]');
  if (sortBtn) {
    const key = sortBtn.dataset.sourceSort;
    if (state.sourceSortKey === key) {
      state.sourceSortDir = state.sourceSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.sourceSortKey = key;
      state.sourceSortDir = 'asc';
    }
    state.sourcePage = 1;
    if (state.sourceDetail) renderSourceDetail(state.sourceDetail);
    return;
  }
  const pageBtn = event.target.closest('[data-source-page]');
  if (!pageBtn || pageBtn.disabled) return;
  state.sourcePage = Number(pageBtn.dataset.sourcePage);
  if (state.sourceDetail) renderSourceDetail(state.sourceDetail);
});

function previousDay(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return '';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

els.reportBtn.addEventListener('click', async () => {
  const tanggal = anchorDate();
  if (!tanggal || !window.KompulirReport) return;
  clearError();
  setLoading(true);
  const label = els.reportBtn.textContent;
  els.reportBtn.textContent = 'Menyusun…';
  try {
    const filters = state.payload?.filters || {};
    const periode = filters.periode || currentPeriode();
    const mulai = filters.mulai || tanggal;
    const sampai = filters.sampai || tanggal;
    const prevMulai = filters.pembandingMulai || previousDay(tanggal);
    const prevSampai = filters.pembandingSampai || prevMulai;
    const current = state.payload;
    const reusable = current
      && current.filters.tanggal === tanggal
      && (current.filters.periode || 'harian') === periode
      && current.filters.level === 'polda'
      && current.filters.kategori === 'ALL';
    const loadJson = async (url) => readJson(await fetch(url));
    const [payload, summary, previous] = await Promise.all([
      reusable
        ? current
        : loadJson(`/api/kompulir?${new URLSearchParams({ tanggal, level: 'polda', periode })}`),
      state.sources && state.sourcesDate === `${mulai}|${sampai}`
        ? state.sources
        : loadJson(`/api/kompulir/sumber?${new URLSearchParams({ mulai, sampai })}`),
      loadJson(`/api/kompulir/sumber?${new URLSearchParams({ mulai: prevMulai, sampai: prevSampai })}`).catch(() => null),
    ]);
    await window.KompulirReport.save(payload, summary, previous);
  } catch (err) {
    showError(err.message || 'Gagal membuat laporan.');
  } finally {
    els.reportBtn.textContent = label;
    setLoading(false);
  }
});

els.pageSize.addEventListener('change', () => {
  state.pageSize = Number(els.pageSize.value) || 25;
  state.page = 1;
  renderTable();
});

els.pager.addEventListener('click', (event) => {
  const button = event.target.closest('[data-page]');
  if (!button || button.disabled) return;
  state.page = Number(button.dataset.page);
  renderTable();
  document.querySelector('.table-wrap')?.scrollTo({ top: 0 });
});

playEntrance();
placeSegments();
window.addEventListener('pagehide', releaseMotion);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeSegments);
boot();
