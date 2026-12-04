const express = require('express');
const { query, ensureInfo, mapDbError } = require('../db');
const { CATEGORIES, LEVELS, isVisibleCategory, kompulirScopeSql } = require('../categories');
const { loadSourceSummary, loadSourceDetail, loadPeriodRows, SOURCES } = require('../sources');
const { PERIODS, periodOf, filtersFor } = require('../periode');

const router = express.Router();

const cache = new Map();
const inflight = new Map();
const CACHE_MS = 20000;

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function summarize(rows, level, fillCategories = false) {
  let totalRows = 0;
  let sudah = 0;
  let belum = 0;
  const wilayah = new Set();
  const byKategori = new Map();
  const byWilayah = new Map();

  for (const row of rows) {
    const count = Number.isFinite(row.total_rows) ? row.total_rows : 0;
    totalRows += count;

    const status = String(row.status_kompulir || '').toLowerCase();
    if (status === 'sudah') sudah += 1;
    else if (status === 'belum') belum += 1;

    const wilayahKey = level === 'polda'
      ? (row.polda || '—')
      : `${row.polda || '—'}||${row.polres || '—'}`;
    const namaWilayah = level === 'polda'
      ? (row.polda || '—')
      : (row.polres ? `${row.polres} · ${row.polda}` : (row.polda || '—'));
    wilayah.add(wilayahKey);

    const kategori = row.kategori || '—';
    const kat = byKategori.get(kategori) || {
      kategori,
      total_rows: 0,
      sudah: 0,
      belum: 0,
    };
    kat.total_rows += count;
    if (status === 'sudah') kat.sudah += 1;
    else if (status === 'belum') kat.belum += 1;
    byKategori.set(kategori, kat);

    const wilayahRow = byWilayah.get(wilayahKey) || {
      nama: namaWilayah,
      total_rows: 0,
      sudah: 0,
      belum: 0,
    };
    wilayahRow.total_rows += count;
    if (status === 'sudah') wilayahRow.sudah += 1;
    else if (status === 'belum') wilayahRow.belum += 1;
    byWilayah.set(wilayahKey, wilayahRow);
  }

  if (fillCategories) {
    for (const name of CATEGORIES) {
      if (!byKategori.has(name)) {
        byKategori.set(name, { kategori: name, total_rows: 0, sudah: 0, belum: 0 });
      }
    }
  }

  const byKategoriList = [...byKategori.values()].sort((a, b) => b.total_rows - a.total_rows || a.kategori.localeCompare(b.kategori, 'id'));
  const byWilayahList = [...byWilayah.values()].sort((a, b) => b.total_rows - a.total_rows || a.nama.localeCompare(b.nama, 'id'));

  return {
    summary: {
      total_rows: totalRows,
      sudah,
      belum,
      entitas: rows.length,
      wilayah: wilayah.size,
    },
    by_kategori: byKategoriList,
    by_wilayah: byWilayahList,
    chart_mode: byKategoriList.length > 1 ? 'kategori' : 'wilayah',
  };
}

async function loadKompulir(tanggal, kategori, level, force = false) {
  const key = `${tanggal}|${kategori ?? ''}|${level}`;
  if (force) cache.delete(key);
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (inflight.has(key)) return inflight.get(key);

  const pending = (async () => {
    const started = Date.now();
    const result = await query(
      `SELECT year_month,
              to_char(tanggal, 'YYYY-MM-DD') AS tanggal,
              polda,
              polres,
              tabel_name,
              kategori,
              total_rows,
              status_kompulir
         FROM get_daily_kompulir($1::date, $2::text, $3::text)
        WHERE ${kompulirScopeSql()}`,
      [tanggal, kategori, level]
    );

    const rows = result.rows.map((row) => {
      const total = Number(row.total_rows);
      return {
        year_month: row.year_month,
        tanggal: row.tanggal,
        polda: row.polda,
        polres: row.polres,
        tabel_name: row.tabel_name,
        kategori: row.kategori,
        total_rows: Number.isFinite(total) ? total : 0,
        status_kompulir: row.status_kompulir,
      };
    });

    const info = await ensureInfo();
    const aggregated = summarize(rows, level, !kategori);
    const value = {
      filters: filtersFor(periodOf('harian', tanggal), {
        tanggal,
        kategori: kategori ?? 'ALL',
        level,
      }),
      source: {
        database: info.database,
        schema_requested: info.schemaRequested,
        schema_active: info.schemaActive,
        function: info.functionName,
        note: info.note,
      },
      ...aggregated,
      rows,
      elapsed_ms: Date.now() - started,
      generated_at: new Date().toISOString(),
    };

    cache.set(key, { expires: Date.now() + CACHE_MS, value });
    console.log(
      `[kompulir] ${tanggal} kategori=${kategori ?? 'ALL'} level=${level} ` +
        `rows=${rows.length} ${value.elapsed_ms}ms`
    );
    return value;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, pending);
  return pending;
}

function entityKey(row, level) {
  const polres = level === 'polda' ? '' : String(row.polres || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const polda = String(row.polda || '').replace(/\s+/g, ' ').trim().toUpperCase();
  const kategori = String(row.kategori || '').trim().toUpperCase();
  return `${polda}|${polres}|${kategori}`;
}

function mergePeriodRows(skeleton, periodRows, level, endDate) {
  const map = new Map();
  skeleton.forEach((row) => {
    map.set(entityKey(row, level), {
      tanggal: endDate,
      polda: row.polda || '—',
      polres: level === 'polda' ? '' : (row.polres || ''),
      tabel_name: row.tabel_name || '',
      kategori: row.kategori,
      total_rows: 0,
      status_kompulir: 'belum',
    });
  });
  periodRows.forEach((row) => {
    const key = entityKey(row, level);
    const existing = map.get(key);
    if (existing) {
      existing.total_rows += row.total_rows;
      existing.status_kompulir = existing.total_rows > 0 ? 'sudah' : 'belum';
      return;
    }
    map.set(key, {
      tanggal: endDate,
      polda: row.polda || '—',
      polres: level === 'polda' ? '' : (row.polres || ''),
      tabel_name: '',
      kategori: row.kategori,
      total_rows: row.total_rows,
      status_kompulir: row.total_rows > 0 ? 'sudah' : 'belum',
    });
  });
  return [...map.values()];
}

async function loadSkeleton(tanggal, kategori, level) {
  const result = await query(
    `SELECT polda, polres, tabel_name, kategori
       FROM get_daily_kompulir($1::date, $2::text, $3::text)
      WHERE ${kompulirScopeSql()}`,
    [tanggal, kategori, level]
  );
  return result.rows;
}

async function loadPeriod(tanggal, kategori, level, periode, force = false) {
  const span = periodOf(periode, tanggal);
  const key = `periode|${span.periode}|${span.start}|${span.end}|${kategori ?? ''}|${level}`;
  if (force) cache.delete(key);
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (inflight.has(key)) return inflight.get(key);

  const pending = (async () => {
    const started = Date.now();
    const [rowsAll, previousRows, skeleton] = await Promise.all([
      loadPeriodRows(span.start, span.end, level),
      loadPeriodRows(span.previousStart, span.previousEnd, level),
      loadSkeleton(tanggal, kategori, level),
    ]);
    const match = (row) => !kategori || String(row.kategori).toUpperCase() === kategori.toUpperCase();
    const periodRows = rowsAll.filter(match);
    const scope = skeleton.filter(match);
    const rows = mergePeriodRows(scope, periodRows, level, span.end);
    const previousMerged = mergePeriodRows(scope, previousRows.filter(match), level, span.previousEnd);
    const previousSummary = summarize(previousMerged, level, false);
    const info = await ensureInfo();
    const aggregated = summarize(rows, level, !kategori);
    const value = {
      filters: filtersFor(span, {
        tanggal,
        kategori: kategori ?? 'ALL',
        level,
      }),
      comparison: {
        total: aggregated.summary.total_rows,
        previous: previousSummary.summary.total_rows,
        sudah: aggregated.summary.sudah,
        previousSudah: previousSummary.summary.sudah,
        belum: aggregated.summary.belum,
        previousBelum: previousSummary.summary.belum,
      },
      source: {
        database: info.database,
        schema_requested: info.schemaRequested,
        schema_active: info.schemaActive,
        function: info.functionName,
        note: 'Agregat rentang tanggal dari tabel sumber.',
      },
      ...aggregated,
      rows,
      elapsed_ms: Date.now() - started,
      generated_at: new Date().toISOString(),
    };
    cache.set(key, { expires: Date.now() + CACHE_MS * 6, value });
    console.log(
      `[periode] ${span.periode} ${span.start}..${span.end} vs ${span.previousStart}..${span.previousEnd} ` +
        `kategori=${kategori ?? 'ALL'} level=${level} rows=${rows.length} ${value.elapsed_ms}ms`
    );
    return value;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, pending);
  return pending;
}

function readRange(req, fallback) {
  const mulai = String(req.query.mulai || req.query.tanggal || fallback).trim();
  const sampai = String(req.query.sampai || req.query.tanggal || mulai).trim();
  if (!isValidDate(mulai) || !isValidDate(sampai) || mulai > sampai) return null;
  return { mulai, sampai };
}

router.get('/health', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  await query('SELECT 1 AS ok');
  res.json({
    ok: true,
    database: info.database,
    schema_requested: info.schemaRequested,
    schema_active: info.schemaActive,
    function: info.functionName,
    note: info.note,
    today: info.today,
  });
}));

router.get('/meta', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  res.json({
    today: info.today,
    categories: CATEGORIES,
    levels: LEVELS,
    database: info.database,
    schema_requested: info.schemaRequested,
    schema_active: info.schemaActive,
    function: info.functionName,
    note: info.note,
  });
}));

function sourceLevel(value) {
  const level = String(value || 'polres').trim().toLowerCase();
  return LEVELS.includes(level) ? level : null;
}

async function cachedSource(key, loader) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (inflight.has(key)) return inflight.get(key);
  const job = Promise.resolve()
    .then(loader)
    .then((value) => {
      cache.set(key, { value, expires: Date.now() + CACHE_MS });
      inflight.delete(key);
      return value;
    })
    .catch((err) => {
      inflight.delete(key);
      throw err;
    });
  inflight.set(key, job);
  return job;
}

router.get('/kompulir/sumber/detail', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  const range = readRange(req, info.today);
  const level = sourceLevel(req.query.level);
  const key = String(req.query.kategori || '').trim().toUpperCase();
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tanggal tidak valid',
      detail: 'Gunakan format YYYY-MM-DD, contoh 2026-11-25.',
    });
  }
  if (!level) {
    return res.status(400).json({
      error: 'Parameter level tidak valid',
      detail: 'Gunakan polres atau polda.',
    });
  }
  if (!isVisibleCategory(key) || !SOURCES.some((item) => item.key === key)) {
    return res.status(400).json({
      error: 'Parameter kategori tidak dikenal',
      detail: 'Pilih salah satu kategori sumber.',
    });
  }
  const category = await cachedSource(
    `sumber-detail|${range.mulai}|${range.sampai}|${level}|${key}`,
    () => loadSourceDetail(range.mulai, range.sampai, level, key)
  );
  res.json({ tanggal: range.sampai, mulai: range.mulai, sampai: range.sampai, level, category });
}));

router.get('/kompulir/sumber', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  const range = readRange(req, info.today);
  if (!range) {
    return res.status(400).json({
      error: 'Parameter tanggal tidak valid',
      detail: 'Gunakan format YYYY-MM-DD, contoh 2026-11-25.',
    });
  }

  const categories = await cachedSource(
    `sumber|${range.mulai}|${range.sampai}`,
    () => loadSourceSummary(range.mulai, range.sampai)
  );
  res.json({ tanggal: range.sampai, mulai: range.mulai, sampai: range.sampai, categories });
}));

router.get('/kompulir', asyncRoute(async (req, res) => {
  const info = await ensureInfo();
  const tanggal = String(req.query.tanggal || info.today).trim();

  if (!isValidDate(tanggal)) {
    return res.status(400).json({
      error: 'Parameter tanggal tidak valid',
      detail: 'Gunakan format YYYY-MM-DD, contoh 2026-11-25.',
    });
  }

  const rawLevel = String(req.query.level || 'polres').trim().toLowerCase();
  if (!LEVELS.includes(rawLevel)) {
    return res.status(400).json({
      error: 'Parameter level tidak valid',
      detail: 'Gunakan polres atau polda.',
    });
  }

  const rawKategori = String(req.query.kategori || '').trim();
  let kategori = null;
  if (rawKategori && !['ALL', 'SEMUA', 'SEMUA KATEGORI'].includes(rawKategori.toUpperCase())) {
    const match = CATEGORIES.find((item) => item.toUpperCase() === rawKategori.toUpperCase());
    if (!match) {
      return res.status(400).json({
        error: 'Parameter kategori tidak dikenal',
        detail: 'Pilih ALL atau salah satu kategori yang tersedia.',
      });
    }
    kategori = match;
  }

  const rawPeriode = String(req.query.periode || 'harian').trim().toLowerCase();
  if (!PERIODS.includes(rawPeriode)) {
    return res.status(400).json({
      error: 'Parameter periode tidak valid',
      detail: 'Gunakan harian, bulanan, semester, atau tahunan.',
    });
  }

  const refresh = req.query.refresh === '1';
  const payload = rawPeriode === 'harian'
    ? await loadKompulir(tanggal, kategori, rawLevel, refresh)
    : await loadPeriod(tanggal, kategori, rawLevel, rawPeriode, refresh);
  res.json(payload);
}));

router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error('[api]', err.message);
  const mapped = mapDbError(err);
  res.status(mapped.status).json(mapped.body);
});

module.exports = router;
