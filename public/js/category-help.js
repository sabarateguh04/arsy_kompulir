window.CATEGORY_HELP = {
  PENDUDUK: {
    unit: 'jiwa',
    snapshot: true,
    definition: 'Jumlah penduduk terakhir yang tercatat pada tiap Polres.',
    method: 'Jumlah data penduduk berdasarkan input terakhir tiap Polres sampai {acuan} pada tahun {tahun}. Bukan penjumlahan antar tanggal.',
  },
  VEHICLE: {
    unit: 'kendaraan',
    snapshot: true,
    definition: 'Jumlah kendaraan terakhir yang tercatat pada tiap Polres.',
    method: 'Jumlah data kendaraan berdasarkan input terakhir tiap Polres sampai {acuan} pada tahun {tahun}. Bukan penjumlahan antar tanggal. Jenis kendaraan pada tanggal terakhir Polres itu dijumlahkan.',
  },
  'DRIVING LICENSE': {
    unit: 'SIM',
    definition: 'Jumlah pemegang SIM yang diinput pada periode ini.',
    method: 'Penjumlahan kolom jumlah pada seluruh baris periode, per jenis SIM.',
  },
  'RAWAN TINDAK PIDANA': {
    unit: 'data',
    definition: 'Jumlah lokasi rawan tindak pidana pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  'RAWAN LANGGAR': {
    unit: 'data',
    definition: 'Jumlah lokasi rawan langgar pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  'PANJANG JALAN': {
    unit: 'data',
    definition: 'Jumlah data jalan yang diinput pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  BLACKSPOT: {
    unit: 'data',
    status: true,
    definition: 'Jumlah titik blackspot pada periode ini.',
    method: 'Total adalah hitungan baris pada rentang tanggal periode. Active adalah status ACTIVE. Non Active adalah status NON ACTIVE. Nilai di luar keduanya, termasuk kosong, digabung sebagai Invalid.',
  },
  TROUBLESPOT: {
    unit: 'data',
    status: true,
    definition: 'Jumlah titik troublespot pada periode ini.',
    method: 'Total adalah hitungan baris pada rentang tanggal periode. Active adalah status ACTIVE. Non Active adalah status NON ACTIVE. Nilai di luar keduanya, termasuk kosong, digabung sebagai Invalid.',
  },
  'PEOPLE MOBILITY': {
    unit: 'pengunjung',
    definition: 'Jumlah pergerakan pengunjung pada periode ini.',
    method: 'Penjumlahan pengunjung datang dan pengunjung berangkat pada rentang tanggal periode.',
  },
  'RAWAN MACET / PERLAMBATAN': {
    unit: 'data',
    definition: 'Jumlah lokasi rawan macet atau perlambatan pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  TRAFFIC: {
    unit: 'kendaraan',
    definition: 'Jumlah lalu lintas kendaraan pada periode ini.',
    method: 'Penjumlahan kolom jumlah pada rentang tanggal periode.',
  },
  'RAWAN LAKA': {
    unit: 'data',
    definition: 'Jumlah lokasi rawan laka pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  ACCIDENT: {
    unit: 'jumlah laka',
    definition: 'Jumlah kejadian kecelakaan pada periode ini.',
    method: 'Hitungan kejadian dengan is_valid = 1 pada tanggal kejadian di rentang periode.',
  },
  'RAWAN BENCANA': {
    unit: 'data',
    definition: 'Jumlah lokasi rawan bencana pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  'OBJECT VITAL': {
    unit: 'data',
    definition: 'Jumlah objek vital yang diinput pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  'CONTIGENCY SERVICE': {
    unit: 'data',
    definition: 'Jumlah layanan kontingensi yang diinput pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  'MEDIA ACTIVITY': {
    unit: 'data',
    definition: 'Jumlah kegiatan media yang diinput pada periode ini.',
    method: 'Hitungan baris sumber pada rentang tanggal periode.',
  },
  VIOLATION: {
    unit: 'tilang',
    definition: 'Jumlah pelanggaran dengan sub kategori tilang pada periode ini.',
    method: 'Penjumlahan kolom jumlah hanya untuk sub kategori TILANG pada rentang tanggal periode.',
  },
};
