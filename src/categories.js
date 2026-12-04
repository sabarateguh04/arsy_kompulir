/** Kategori pada master_sumber di get_daily_kompulir, sebelum filter tampilan. */
const ALL_CATEGORIES = [
  'PANJANG JALAN',
  'DRIVING LICENSE',
  'RAWAN TINDAK PIDANA',
  'RAWAN LANGGAR',
  'PENDUDUK',
  'BLACKSPOT',
  'TROUBLESPOT',
  'PEOPLE MOBILITY',
  'RAWAN MACET / PERLAMBATAN',
  'VEHICLE',
  'TRAFFIC',
  'RAWAN LAKA',
  'ACCIDENT',
  'RAWAN BENCANA',
  'OBJECT VITAL',
  'OPERATION CONTROL',
  'CONTIGENCY SERVICE',
  'MEDIA ACTIVITY',
  'VIOLATION',
];

/** Tidak ditampilkan dan tidak dihitung. Data di tabel tidak dihapus. */
const HIDDEN_CATEGORIES = ['OPERATION CONTROL'];

/**
 * Nama Polda yang dihitung. Spasi sesudah POLDA wajib, jadi
 * "PJR INDUK KORLANTAS" dan "PUSDIKLANTAS" tidak lolos.
 * Predikat ini dipakai di hasil fungsi maupun tabel sumber.
 */
const POLDA_SCOPE_SQL = `upper(btrim(polda::text)) LIKE 'POLDA %'`;

function sqlLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function isVisibleCategory(name) {
  const key = String(name || '').trim().toUpperCase();
  return ALL_CATEGORIES.includes(key) && !HIDDEN_CATEGORIES.includes(key);
}

/** Kategori yang boleh muncul di API, dropdown, KPI, dan laporan. */
const CATEGORIES = ALL_CATEGORIES.filter((name) => isVisibleCategory(name));

/**
 * Filter baris keluaran get_daily_kompulir.
 * Dipasang di luar fungsi, bukan di dalam JOIN, supaya baris "belum"
 * untuk Polda yang lolos tetap ikut sebagai penyebut.
 */
function kompulirScopeSql() {
  const hidden = HIDDEN_CATEGORIES.map(sqlLiteral).join(', ');
  return `(${POLDA_SCOPE_SQL}) AND (upper(btrim(kategori::text)) NOT IN (${hidden}))`;
}

module.exports = {
  ALL_CATEGORIES,
  HIDDEN_CATEGORIES,
  CATEGORIES,
  LEVELS: ['polres', 'polda'],
  POLDA_SCOPE_SQL,
  isVisibleCategory,
  kompulirScopeSql,
};
