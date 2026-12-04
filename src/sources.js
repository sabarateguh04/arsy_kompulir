const { query, importQuery } = require('./db');
const { POLDA_SCOPE_SQL, isVisibleCategory } = require('./categories');

const textFilter = `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date`;

function column(key, label, sql, numeric = false) {
  return { key, label, sql, numeric };
}

function dateColumn(key, label) {
  return column(key, label, `to_char(${key}, 'YYYY-MM-DD') AS ${key}`);
}

const SOURCES = [
  {
    key: 'DRIVING LICENSE',
    label: 'Driving License',
    table: 'tbl_import_driving_license',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_sim'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_sim', 'Jenis SIM', 'jenis_sim'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'RAWAN TINDAK PIDANA',
    label: 'Rawan Tindak Pidana',
    table: 'tbl_import_rawan_tindak_pidana',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'RAWAN LANGGAR',
    label: 'Rawan Langgar',
    table: 'tbl_import_rawan_langgar',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'PENDUDUK',
    label: 'Penduduk',
    table: 'tbl_import_penduduk',
    where: textFilter,
    snapshot: {
      value: 'jumlah_penduduk',
      grain: [],
      from: `SELECT coalesce(nullif(btrim(polda::text), ''), '—') AS polda,
                    coalesce(nullif(btrim(polres::text), ''), '—') AS polres,
                    tanggal,
                    jumlah_penduduk::float8 AS jumlah,
                    ctddate, ctdtime, ctdupd, rowid
               FROM tbl_import_penduduk
              WHERE is_deleted = '0'
                AND is_valid = 0
                AND tanggal >= $1::date
                AND tanggal <= $2::date
                AND (${POLDA_SCOPE_SQL})`,
    },
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah_penduduk)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'PANJANG JALAN',
    label: 'Data Jalan',
    table: 'tbl_import_data_jalan',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'BLACKSPOT',
    label: 'Blackspot',
    table: 'tbl_import_blackspot',
    // is_deleted varchar, is_valid integer. Nilai tersimpan '0' dan '1'.
    where: `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date`,
    statusColumn: 'status_blackspot',
    group: ['tanggal', 'polda', 'polres', 'status_blackspot'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('status_blackspot', 'Status blackspot', 'status_blackspot'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'TROUBLESPOT',
    label: 'Troublespot',
    table: 'tbl_import_troublespot',
    // is_deleted varchar, is_valid integer. Nilai tersimpan '0' dan '1'.
    where: `is_deleted = '0' AND is_valid = 0 AND tanggal BETWEEN $1::date AND $2::date`,
    statusColumn: 'status_troublespot',
    group: ['tanggal', 'polda', 'polres', 'status_troublespot'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('status_troublespot', 'Status troublespot', 'status_troublespot'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'PEOPLE MOBILITY',
    label: 'People Mobility',
    table: 'tbl_import_people_mobility',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data_in', 'Jumlah masuk', 'sum(pengunjung_lk_datang + pengunjung_pr_datang)::float8 AS jumlah_data_in', true),
      column('jumlah_out', 'Jumlah keluar', 'sum(pengunjung_lk_berangkat + pengunjung_pr_berangkat)::float8 AS jumlah_out', true),
    ],
  },
  {
    key: 'RAWAN MACET / PERLAMBATAN',
    label: 'Rawan Macet / Perlambatan',
    table: 'tbl_import_rawan_macet',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'VEHICLE',
    label: 'Vehicle',
    // Nama pendek di import (JAWA TIMUR / JOMBANG) dihubungkan ke nama resmi satker.
    table: `(SELECT r.tanggal,
                    r.jenis_kendaraan,
                    r.jumlah,
                    r.is_deleted,
                    btrim(s.polda) AS polda,
                    btrim(s.polres) AS polres
               FROM tbl_import_ranmor_eri r
               JOIN mstr_satker_eri s
                 ON upper(btrim(s.nama_polda)) = upper(btrim(r.polda))
                AND upper(btrim(s.nama_polres)) = upper(btrim(r.polres))
              WHERE r.is_deleted = 0
                AND r.tanggal BETWEEN $1::date AND $2::date) tbl_import_ranmor_eri`,
    where: 'is_deleted = 0 AND tanggal BETWEEN $1::date AND $2::date',
    snapshot: {
      value: 'jumlah',
      grain: ['jenis_kendaraan'],
      satker: true,
      from: `SELECT btrim(polda) AS polda,
                    btrim(polres) AS polres,
                    tanggal,
                    btrim(jenis_kendaraan::text) AS jenis_kendaraan,
                    jumlah::float8 AS jumlah,
                    ctddate, ctdtime, ctdupd, rowid
               FROM tbl_import_ranmor_eri
              WHERE is_deleted = 0
                AND tanggal >= $1::date
                AND tanggal <= $2::date
                AND nullif(btrim(polres), '') IS NOT NULL`,
    },
    group: ['tanggal', 'polda', 'polres', 'jenis_kendaraan'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_kendaraan', 'Jenis kendaraan', 'jenis_kendaraan'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'TRAFFIC',
    label: 'Traffic',
    table: 'tbl_import_traffic_data',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('bus', 'Bus', 'sum(bus)::float8 AS bus', true),
      column('minibus', 'Minibus', 'sum(minibus)::float8 AS minibus', true),
      column('truck', 'Truck', 'sum(truck)::float8 AS truck', true),
      column('motor', 'Motor', 'sum(motor)::float8 AS motor', true),
      column('ransus', 'Ransus', 'sum(ransus)::float8 AS ransus', true),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
  {
    key: 'RAWAN LAKA',
    label: 'Rawan Laka',
    table: 'tbl_import_rawan_laka',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'ACCIDENT',
    label: 'Accident',
    table: 'tbl_import_data_kecelakaan_irsms',
    where: `is_delete::text = '0' AND is_valid = 1 AND tanggal_kejadian BETWEEN $1::date AND $2::date`,
    reportAggregate: 'count(*)',
    group: ['tanggal_kejadian', 'polda', 'polres', 'tingkat_kecelakaan'],
    columns: [
      dateColumn('tanggal_kejadian', 'Tanggal kejadian'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('tingkat_kecelakaan', 'Tingkat kecelakaan', 'tingkat_kecelakaan'),
      column('jumlah_laka', 'Jumlah laka', 'count(*)::int AS jumlah_laka', true),
      column('meninggal', 'Meninggal', 'sum(jumlah_md)::float8 AS meninggal', true),
      column('luka_berat', 'Luka berat', 'sum(jumlah_lb)::float8 AS luka_berat', true),
      column('luka_ringan', 'Luka ringan', 'sum(jumlah_lr)::float8 AS luka_ringan', true),
    ],
  },
  {
    key: 'RAWAN BENCANA',
    label: 'Rawan Bencana',
    table: 'tbl_import_rawan_bencana',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'OBJECT VITAL',
    label: 'Object Vital',
    table: 'tbl_import_object_vital',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_fasilitas'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_fasilitas', 'Jenis fasilitas', 'jenis_fasilitas'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'OPERATION CONTROL',
    label: 'Operation Control',
    table: 'tbl_import_operation_control',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_giat'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_giat', 'Jenis giat', 'jenis_giat'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'CONTIGENCY SERVICE',
    label: 'Contingency Service',
    table: 'tbl_import_contigency_service',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'jenis_contigency'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('jenis_contigency', 'Jenis contigency', 'jenis_contigency'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'MEDIA ACTIVITY',
    label: 'Media Activity',
    table: 'tbl_import_media_activity',
    where: textFilter,
    group: ['tanggal', 'polda', 'polres', 'media_sosial'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('media_sosial', 'Media sosial', 'media_sosial'),
      column('jumlah_data', 'Jumlah', 'count(*)::int AS jumlah_data', true),
    ],
  },
  {
    key: 'VIOLATION',
    label: 'Violation',
    table: 'tbl_summary_dakgar_polres',
    where: 'tanggal BETWEEN $1::date AND $2::date',
    reportAggregate: `sum(jumlah) FILTER (WHERE upper(btrim(sub_kategori::text)) = 'TILANG')`,
    group: ['tanggal', 'polda', 'polres', 'kategori', 'sub_kategori'],
    columns: [
      dateColumn('tanggal', 'Tanggal'),
      column('polda', 'Polda', 'polda'),
      column('polres', 'Polres', 'polres'),
      column('kategori', 'Kategori', 'kategori'),
      column('sub_kategori', 'Sub kategori', 'sub_kategori'),
      column('jumlah_data', 'Jumlah', 'sum(jumlah)::float8 AS jumlah_data', true),
    ],
  },
];

function listedSources() {
  return SOURCES.filter((source) => isVisibleCategory(source.key));
}

function whereSql(source) {
  const scope = source.poldaScope || POLDA_SCOPE_SQL;
  return `(${source.where}) AND (${scope})`;
}

function measureExpr(column) {
  return column.sql.replace(/\s*::\w+\s+AS\s+\w+\s*$/i, '');
}

function totalExpr(source) {
  const jumlah = source.columns.find((item) => item.key === 'jumlah_data' || item.key === 'jumlah_laka');
  if (jumlah) return measureExpr(jumlah);
  return source.columns.filter((item) => item.numeric).map(measureExpr).join(' + ');
}

function snapshotRowsSql(source) {
  const grain = source.snapshot.grain;
  const grainCols = grain.length ? `, ${grain.join(', ')}` : '';
  const grainOrder = grain.length ? `, ${grain.map((column) => `upper(${column})`).join(', ')}` : '';
  const names = source.snapshot.satker
    ? `btrim(s.polda) AS polda, btrim(s.polres) AS polres, snap.tanggal, snap.jumlah${grain.map((column) => `, snap.${column}`).join('')}`
    : `snap.polda, snap.polres, snap.tanggal, snap.jumlah${grain.map((column) => `, snap.${column}`).join('')}`;
  const satkerJoin = source.snapshot.satker
    ? `JOIN mstr_satker_eri s
         ON upper(btrim(s.nama_polda)) = upper(snap.polda)
        AND upper(btrim(s.nama_polres)) = upper(snap.polres)
      WHERE upper(btrim(s.polda)) LIKE 'POLDA %'`
    : '';
  // Satu pembacaan tabel. Revisi = input terbaru; rincian grain tetap dijumlahkan di luar.
  return `WITH raw AS MATERIALIZED (
            ${source.snapshot.from}
          ),
          revised AS (
            SELECT DISTINCT ON (upper(polda), upper(polres), tanggal${grainOrder})
                   polda, polres, tanggal, jumlah${grainCols}
              FROM raw
             ORDER BY upper(polda), upper(polres), tanggal${grainOrder},
                      ctddate DESC NULLS LAST,
                      ctdtime DESC NULLS LAST,
                      ctdupd DESC NULLS LAST,
                      rowid DESC
          ),
          latest AS (
            SELECT upper(polda) AS polda_key,
                   upper(polres) AS polres_key,
                   max(tanggal) AS tanggal
              FROM revised
             GROUP BY 1, 2
          )
          SELECT ${names}
            FROM revised snap
            JOIN latest
              ON latest.polda_key = upper(snap.polda)
             AND latest.polres_key = upper(snap.polres)
             AND latest.tanggal = snap.tanggal
            ${satkerJoin}`;
}

function snapshotSummarySql(source) {
  return `SELECT '${source.key}'::text AS kategori,
            polda,
            coalesce(sum(jumlah), 0)::float8 AS jumlah,
            coalesce(sum(jumlah), 0)::float8 AS laporan,
            to_char(min(tanggal), 'YYYY-MM-DD') AS tanggal_min,
            to_char(max(tanggal), 'YYYY-MM-DD') AS tanggal_max
       FROM (${snapshotRowsSql(source)}) snap
      GROUP BY polda`;
}

function dateSpanSelect(source) {
  const column = source.columns[0].key;
  if (source.key === 'VIOLATION') {
    const tilang = `FILTER (WHERE upper(btrim(sub_kategori::text)) = 'TILANG')`;
    return `to_char(min(tanggal) ${tilang}, 'YYYY-MM-DD') AS tanggal_min,
            to_char(max(tanggal) ${tilang}, 'YYYY-MM-DD') AS tanggal_max`;
  }
  return `to_char(min(${column}), 'YYYY-MM-DD') AS tanggal_min,
          to_char(max(${column}), 'YYYY-MM-DD') AS tanggal_max`;
}

function standardSummarySql(source) {
  const jumlahExpr = `coalesce(${totalExpr(source)}, 0)::float8`;
  const laporanExpr = source.reportAggregate
    ? `coalesce(${source.reportAggregate}, 0)::float8`
    : jumlahExpr;
  return `SELECT '${source.key}'::text AS kategori,
            coalesce(nullif(btrim(polda::text), ''), '—') AS polda,
            ${jumlahExpr} AS jumlah,
            ${laporanExpr} AS laporan,
            ${dateSpanSelect(source)}
       FROM ${source.table}
      WHERE ${whereSql(source)}
      GROUP BY 2`;
}

function statusSummarySql(source) {
  const norm = `upper(btrim(${source.statusColumn}::text))`;
  return `SELECT '${source.key}'::text AS kategori,
            count(*) FILTER (WHERE ${norm} = 'ACTIVE')::int AS active,
            count(*) FILTER (WHERE ${norm} = 'NON ACTIVE')::int AS non_active,
            count(*) FILTER (
              WHERE coalesce(${norm}, '') <> 'ACTIVE'
                AND coalesce(${norm}, '') <> 'NON ACTIVE'
            )::int AS invalid
       FROM ${source.table}
      WHERE ${whereSql(source)}`;
}

function shapeSource(source, level) {
  if (level !== 'polda') return source;
  return {
    ...source,
    columns: source.columns.filter((item) => item.key !== 'polres'),
    group: source.group.filter((item) => item !== 'polres'),
  };
}

function snapshotDetailSql(source) {
  const grain = source.snapshot.grain.filter((column) => source.group.includes(column));
  const polres = source.group.includes('polres');
  const select = [
    `to_char(tanggal, 'YYYY-MM-DD') AS tanggal`,
    'polda',
    polres ? 'polres' : null,
    ...grain,
    'sum(jumlah)::float8 AS jumlah_data',
  ].filter(Boolean);
  const group = ['tanggal', 'polda', polres ? 'polres' : null, ...grain].filter(Boolean);
  return `SELECT ${select.join(', ')}
            FROM (${snapshotRowsSql(source)}) snap
           GROUP BY ${group.join(', ')}
           ORDER BY ${group.join(', ')}`;
}

function sourceSql(source) {
  if (source.snapshot) return snapshotDetailSql(source);
  const selectList = source.columns.map((item) => item.sql).join(', ');
  const groupList = source.group.join(', ');
  return `SELECT ${selectList}
            FROM ${source.table}
           WHERE ${whereSql(source)}
           GROUP BY ${groupList}
           ORDER BY ${groupList}`;
}

function normalize(value, numeric) {
  if (value == null || value === '') return null;
  if (!numeric) return String(value);
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function present(source, rows) {
  return {
    key: source.key,
    label: source.label,
    columns: source.columns.map(({ key, label, numeric }) => ({ key, label, numeric })),
    rows: rows.map((row) => {
      const record = {};
      source.columns.forEach((item) => {
        record[item.key] = normalize(row[item.key], item.numeric);
      });
      return record;
    }),
  };
}

function earlierDate(current, next) {
  if (!next) return current || null;
  if (!current || next < current) return next;
  return current;
}

function laterDate(current, next) {
  if (!next) return current || null;
  if (!current || next > current) return next;
  return current;
}

function yearStart(end) {
  return `${String(end).slice(0, 4)}-01-01`;
}

async function vehicleSnapshotLines(end) {
  const params = [yearStart(end), end];
  const [reduced, satkerResult] = await Promise.all([
    importQuery(
      `WITH latest AS (
         SELECT btrim(polda) AS polda, btrim(polres) AS polres, max(tanggal) AS tanggal
           FROM tbl_import_ranmor_eri
          WHERE is_deleted = 0
            AND tanggal >= $1::date
            AND tanggal <= $2::date
            AND nullif(btrim(polres), '') IS NOT NULL
          GROUP BY 1, 2
       ),
       revised AS (
         SELECT DISTINCT ON (upper(l.polda), upper(l.polres), upper(btrim(r.jenis_kendaraan::text)))
                l.polda, l.polres,
                to_char(l.tanggal, 'YYYY-MM-DD') AS tanggal,
                btrim(r.jenis_kendaraan::text) AS jenis_kendaraan,
                r.jumlah::float8 AS jumlah
           FROM latest l
           JOIN tbl_import_ranmor_eri r
             ON btrim(r.polda) = l.polda
            AND btrim(r.polres) = l.polres
            AND r.tanggal = l.tanggal
            AND r.is_deleted = 0
          ORDER BY upper(l.polda), upper(l.polres), upper(btrim(r.jenis_kendaraan::text)),
                   r.ctddate DESC NULLS LAST, r.ctdtime DESC NULLS LAST,
                   r.ctdupd DESC NULLS LAST, r.rowid DESC
       )
       SELECT polda, polres, tanggal, jenis_kendaraan, jumlah FROM revised`,
      params,
    ),
    query(
      `SELECT upper(btrim(nama_polda)) AS nama_polda,
              upper(btrim(nama_polres)) AS nama_polres,
              btrim(polda) AS polda,
              btrim(polres) AS polres
         FROM mstr_satker_eri
        WHERE upper(btrim(polda)) LIKE 'POLDA %'`,
    ),
  ]);
  const names = new Map();
  satkerResult.rows.forEach((row) => {
    const key = `${row.nama_polda}|${row.nama_polres}`;
    const list = names.get(key) || [];
    list.push(row);
    names.set(key, list);
  });
  const lines = [];
  reduced.rows.forEach((row) => {
    const key = `${String(row.polda ?? '').trim().toUpperCase()}|${String(row.polres ?? '').trim().toUpperCase()}`;
    (names.get(key) || []).forEach((name) => {
      lines.push({
        tanggal: row.tanggal,
        polda: name.polda || '—',
        polres: name.polres || '—',
        jenis_kendaraan: row.jenis_kendaraan,
        jumlah: Number(row.jumlah) || 0,
      });
    });
  });
  return lines;
}

function vehicleSummaryRows(lines) {
  const byPolda = new Map();
  lines.forEach((line) => {
    const item = byPolda.get(line.polda) || {
      kategori: 'VEHICLE',
      polda: line.polda,
      jumlah: 0,
      laporan: 0,
      tanggal_min: line.tanggal,
      tanggal_max: line.tanggal,
    };
    item.jumlah += line.jumlah;
    item.laporan += line.jumlah;
    if (line.tanggal < item.tanggal_min) item.tanggal_min = line.tanggal;
    if (line.tanggal > item.tanggal_max) item.tanggal_max = line.tanggal;
    byPolda.set(line.polda, item);
  });
  return [...byPolda.values()];
}

function vehicleDetailRows(lines, withPolres) {
  const grouped = new Map();
  lines.forEach((line) => {
    const key = [line.tanggal, line.polda, withPolres ? line.polres : '', line.jenis_kendaraan].join('|');
    const item = grouped.get(key) || {
      tanggal: line.tanggal,
      polda: line.polda,
      polres: line.polres,
      jenis_kendaraan: line.jenis_kendaraan,
      jumlah_data: 0,
    };
    item.jumlah_data += line.jumlah;
    grouped.set(key, item);
  });
  return [...grouped.values()];
}

async function loadSourceSummary(start, end) {
  const endDate = end || start;
  const params = [start, endDate];
  const snapshotParams = [yearStart(endDate), endDate];
  const sources = listedSources();
  const standard = sources.filter((source) => !source.snapshot);
  const snapshots = sources.filter((source) => source.snapshot && source.key !== 'VEHICLE');
  const statuses = sources.filter((source) => source.statusColumn);
  const results = await Promise.all([
    standard.length
      ? query(standard.map(standardSummarySql).join('\nUNION ALL\n'), params)
      : Promise.resolve({ rows: [] }),
    ...snapshots.map((source) => query(snapshotSummarySql(source), snapshotParams)),
    vehicleSnapshotLines(endDate).then((lines) => ({ rows: vehicleSummaryRows(lines) })),
    statuses.length
      ? query(statuses.map(statusSummarySql).join('\nUNION ALL\n'), params)
      : Promise.resolve({ rows: [] }),
  ]);
  const statusRows = results.pop().rows;
  const result = { rows: results.flatMap((item) => item.rows) };
  const byKey = new Map(listedSources().map((source) => [source.key, {
    key: source.key,
    label: source.label,
    jumlah: 0,
    laporan: 0,
    polda: [],
    last_update: { min: null, max: null },
    status: null,
  }]));
  result.rows.forEach((row) => {
    const item = byKey.get(row.kategori);
    if (!item) return;
    const jumlah = Number(row.jumlah);
    const laporan = Number(row.laporan);
    const value = Number.isFinite(jumlah) ? jumlah : 0;
    const reportValue = Number.isFinite(laporan) ? laporan : value;
    item.jumlah += value;
    item.laporan += reportValue;
    item.last_update.min = earlierDate(item.last_update.min, row.tanggal_min);
    item.last_update.max = laterDate(item.last_update.max, row.tanggal_max);
    if (reportValue) item.polda.push({ polda: row.polda || '—', jumlah: reportValue });
  });
  statusRows.forEach((row) => {
    const item = byKey.get(row.kategori);
    if (!item) return;
    item.status = {
      active: Number(row.active) || 0,
      non_active: Number(row.non_active) || 0,
      invalid: Number(row.invalid) || 0,
    };
  });
  return [...byKey.values()];
}

async function loadSourceDetail(start, end, level, key) {
  const source = listedSources().find((item) => item.key === key);
  if (!source) return null;
  const shaped = shapeSource(source, level === 'polda' ? 'polda' : 'polres');
  const endDate = end || start;
  if (source.key === 'VEHICLE') {
    const lines = await vehicleSnapshotLines(endDate);
    return present(shaped, vehicleDetailRows(lines, shaped.group.includes('polres')));
  }
  const snapshotParams = source.snapshot ? [yearStart(endDate), endDate] : [start, endDate];
  const result = await query(sourceSql(shaped), snapshotParams);
  return present(shaped, result.rows);
}

function periodSelect(level) {
  const polresSelect = level === 'polres'
    ? `coalesce(nullif(btrim(polres::text), ''), '—') AS polres,`
    : `'—'::text AS polres,`;
  const groupBy = level === 'polres' ? '2, 3' : '2';
  return { polresSelect, groupBy };
}

function vehiclePeriodSql(level) {
  const polresSelect = level === 'polres'
    ? `coalesce(nullif(btrim(s.polres), ''), '—') AS polres,`
    : `'—'::text AS polres,`;
  const groupBy = level === 'polres' ? '2, 3' : '2';
  // Hitung dulu di tabel sumber. Join satker pada setiap baris impor menarik
  // seluruh tahun ke server ini dan melewati batas 120 detik.
  return `SELECT 'VEHICLE'::text AS kategori,
            coalesce(nullif(btrim(s.polda), ''), '—') AS polda,
            ${polresSelect}
            sum(r.baris)::float8 AS jumlah
       FROM (SELECT btrim(polda) AS polda,
                    btrim(polres) AS polres,
                    count(*)::float8 AS baris
               FROM tbl_import_ranmor_eri
              WHERE is_deleted = 0
                AND tanggal BETWEEN $1::date AND $2::date
              GROUP BY 1, 2) r
       JOIN mstr_satker_eri s
         ON upper(btrim(s.nama_polda)) = upper(r.polda)
        AND upper(btrim(s.nama_polres)) = upper(r.polres)
      WHERE upper(btrim(s.polda)) LIKE 'POLDA %'
      GROUP BY ${groupBy}`;
}

function periodSql(level) {
  const { polresSelect, groupBy } = periodSelect(level);
  // Banyak baris sumber, sama seperti total_rows harian. Nilai laporan tetap di summarySql.
  return listedSources().map((source) => {
    if (source.key === 'VEHICLE') return vehiclePeriodSql(level);
    return `SELECT '${source.key}'::text AS kategori,
            coalesce(nullif(btrim(polda::text), ''), '—') AS polda,
            ${polresSelect}
            count(*)::float8 AS jumlah
       FROM ${source.table}
      WHERE ${whereSql(source)}
      GROUP BY ${groupBy}`;
  }).join('\nUNION ALL\n');
}

async function loadPeriodRows(start, end, level) {
  const result = await query(periodSql(level === 'polda' ? 'polda' : 'polres'), [start, end || start]);
  return result.rows.map((row) => {
    const jumlah = Number(row.jumlah);
    const total = Number.isFinite(jumlah) ? jumlah : 0;
    return {
      tanggal: end || start,
      polda: row.polda || '—',
      polres: level === 'polda' ? '' : (row.polres || '—'),
      tabel_name: '',
      kategori: row.kategori,
      total_rows: total,
      status_kompulir: total > 0 ? 'sudah' : 'belum',
    };
  }).filter((row) => row.total_rows > 0);
}

module.exports = { loadSourceSummary, loadSourceDetail, loadPeriodRows, SOURCES };
