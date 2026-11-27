/* DompetKeluarga — data: kategori, transaksi awal, tujuan tabungan,
   generator riwayat deterministik, dan penyimpanan lokal. */

export const STORAGE_KEY = 'dompetkeluarga-v1';
export const CURRENT_MONTH = '2026-11';

/** Kategori bawaan. budget = batas bulanan (Rp) untuk kategori pengeluaran. */
export const DEFAULT_CATEGORIES = [
  { id: 'belanja', name: 'Belanja Harian', icon: '🛒', color: '#2e7d52', type: 'expense', budget: 3500000 },
  { id: 'listrik-air', name: 'Listrik & Air', icon: '💡', color: '#f2a33c', type: 'expense', budget: 800000 },
  { id: 'internet', name: 'Internet & HP', icon: '📶', color: '#5b8def', type: 'expense', budget: 450000 },
  { id: 'transport', name: 'Transport', icon: '🚌', color: '#e2603f', type: 'expense', budget: 1200000 },
  { id: 'sekolah', name: 'Sekolah Anak', icon: '🎒', color: '#7b5ea7', type: 'expense', budget: 2000000 },
  { id: 'makan-luar', name: 'Makan di Luar', icon: '🍜', color: '#d96c4f', type: 'expense', budget: 900000 },
  { id: 'kesehatan', name: 'Kesehatan', icon: '💊', color: '#4a9e8f', type: 'expense', budget: 600000 },
  { id: 'hiburan', name: 'Hiburan', icon: '🎬', color: '#c95d7f', type: 'expense', budget: 500000 },
  { id: 'pakaian', name: 'Pakaian', icon: '👕', color: '#8a6d3b', type: 'expense', budget: 400000 },
  { id: 'rumah', name: 'Perawatan Rumah', icon: '🏠', color: '#6b8e23', type: 'expense', budget: 500000 },
  { id: 'cicilan', name: 'Cicilan Motor', icon: '🏍️', color: '#546e7a', type: 'expense', budget: 1150000 },
  { id: 'tabungan', name: 'Tabungan & Investasi', icon: '💰', color: '#b97a17', type: 'expense', budget: 2000000 },
  { id: 'lainnya', name: 'Lainnya', icon: '📦', color: '#9e9e9e', type: 'expense', budget: 300000 },
  { id: 'gaji', name: 'Gaji', icon: '💼', color: '#2e7d52', type: 'income', budget: 0 },
  { id: 'usaha', name: 'Usaha Sampingan', icon: '🧺', color: '#b97a17', type: 'income', budget: 0 },
  { id: 'pemasukan-lain', name: 'Pemasukan Lain', icon: '🎁', color: '#546e7a', type: 'income', budget: 0 },
];

/** Tujuan tabungan bawaan keluarga. */
export const DEFAULT_GOALS = [
  { id: 'dana-darurat', name: 'Dana Darurat', icon: '🛟', color: '#0f5d4f', target: 10000000, saved: 6250000, deadline: '2027-03-31' },
  { id: 'liburan', name: 'Liburan Keluarga', icon: '🏖️', color: '#f2a33c', target: 6000000, saved: 2400000, deadline: '2026-12-20' },
  { id: 'renovasi', name: 'Renovasi Dapur', icon: '🍳', color: '#e2603f', target: 15000000, saved: 3750000, deadline: '2027-06-30' },
  { id: 'pendidikan', name: 'Pendidikan Anak', icon: '🎓', color: '#7b5ea7', target: 8000000, saved: 5100000, deadline: '2027-01-15' },
];

/* Transaksi Oktober–November 2026, ditulis tangan dari pola belanja keluarga.
   t = [tanggal, jenis, kategori, keterangan, jumlah, cara bayar] */
const SEED_ROWS = [
  // --- November 2026 ---
  ['2026-11-01', 'income', 'gaji', 'Gaji bulanan — PT Nusantara Jaya', 12500000, 'Transfer'],
  ['2026-11-01', 'income', 'gaji', 'Tunjangan transportasi', 1500000, 'Transfer'],
  ['2026-11-01', 'expense', 'belanja', 'Belanja mingguan Pasar Minggu', 685000, 'Tunai'],
  ['2026-11-02', 'expense', 'listrik-air', 'Token listrik PLN 500 ribu', 500000, 'E-wallet'],
  ['2026-11-02', 'expense', 'transport', 'Bensin Pertalite motor', 120000, 'Tunai'],
  ['2026-11-03', 'expense', 'sekolah', 'SPP sekolah Anisa bulan November', 1250000, 'Transfer'],
  ['2026-11-03', 'expense', 'makan-luar', 'Makan malam warteg sekeluarga', 85000, 'Tunai'],
  ['2026-11-04', 'expense', 'internet', 'Paket internet IndiHome', 385000, 'Transfer'],
  ['2026-11-05', 'income', 'usaha', 'Jualan kue — pesanan arisan RT', 850000, 'Transfer'],
  ['2026-11-06', 'expense', 'belanja', 'Belanja bulanan supermarket', 1240000, 'E-wallet'],
  ['2026-11-07', 'expense', 'kesehatan', 'Periksa ke puskesmas + obat', 175000, 'Tunai'],
  ['2026-11-08', 'expense', 'transport', 'Ojek online antar anak les', 96000, 'E-wallet'],
  ['2026-11-08', 'expense', 'belanja', 'Sayur & buah pasar pagi', 210000, 'Tunai'],
  ['2026-11-09', 'expense', 'cicilan', 'Cicilan motor bulan November', 1150000, 'Transfer'],
  ['2026-11-10', 'expense', 'tabungan', 'Setor dana darurat', 1000000, 'Transfer'],
  ['2026-11-11', 'expense', 'hiburan', 'Nonton bioskop sekeluarga', 320000, 'E-wallet'],
  ['2026-11-12', 'income', 'usaha', 'Jualan kue — pesanan kantor', 1200000, 'Transfer'],
  ['2026-11-13', 'expense', 'belanja', 'Belanja mingguan Pasar Minggu', 540000, 'Tunai'],
  ['2026-11-14', 'expense', 'listrik-air', 'Tagihan air PAM Jaya', 185000, 'Transfer'],
  ['2026-11-15', 'expense', 'makan-luar', 'Makan siang di rumah makan Padang', 145000, 'Tunai'],
  ['2026-11-16', 'expense', 'sekolah', 'Buku & alat tulis Anisa', 230000, 'Tunai'],
  ['2026-11-17', 'expense', 'transport', 'Bensin Pertalite motor', 110000, 'Tunai'],
  ['2026-11-18', 'expense', 'belanja', 'Daging & ikan pasar', 310000, 'Tunai'],
  ['2026-11-19', 'expense', 'rumah', 'Ganti lampu & keran bocor', 275000, 'Tunai'],
  ['2026-11-20', 'income', 'usaha', 'Jualan kue — pesanan ulang tahun', 650000, 'Transfer'],
  ['2026-11-21', 'expense', 'pakaian', 'Seragam sekolah Anisa', 385000, 'Tunai'],
  ['2026-11-22', 'expense', 'belanja', 'Belanja mingguan Pasar Minggu', 610000, 'Tunai'],
  ['2026-11-23', 'expense', 'internet', 'Pulsa HP ayah & ibu', 150000, 'E-wallet'],
  ['2026-11-24', 'expense', 'makan-luar', 'Jajan sore anak-anak', 65000, 'Tunai'],
  ['2026-11-25', 'expense', 'tabungan', 'Setor tabungan liburan', 500000, 'Transfer'],
  ['2026-11-26', 'expense', 'transport', 'Ojek online antar anak les', 88000, 'E-wallet'],
  ['2026-11-27', 'expense', 'belanja', 'Beras 10 kg & minyak goreng', 245000, 'Tunai'],
  // --- Oktober 2026 ---
  ['2026-10-01', 'income', 'gaji', 'Gaji bulanan — PT Nusantara Jaya', 12500000, 'Transfer'],
  ['2026-10-01', 'income', 'gaji', 'Tunjangan transportasi', 1500000, 'Transfer'],
  ['2026-10-02', 'expense', 'belanja', 'Belanja mingguan Pasar Minggu', 720000, 'Tunai'],
  ['2026-10-03', 'expense', 'listrik-air', 'Token listrik PLN 500 ribu', 500000, 'E-wallet'],
  ['2026-10-04', 'expense', 'sekolah', 'SPP sekolah Anisa bulan Oktober', 1250000, 'Transfer'],
  ['2026-10-05', 'expense', 'internet', 'Paket internet IndiHome', 385000, 'Transfer'],
  ['2026-10-06', 'expense', 'transport', 'Bensin Pertalite motor', 125000, 'Tunai'],
  ['2026-10-08', 'income', 'usaha', 'Jualan kue — pesanan arisan RT', 780000, 'Transfer'],
  ['2026-10-09', 'expense', 'cicilan', 'Cicilan motor bulan Oktober', 1150000, 'Transfer'],
  ['2026-10-10', 'expense', 'belanja', 'Belanja bulanan supermarket', 1180000, 'E-wallet'],
  ['2026-10-12', 'expense', 'makan-luar', 'Makan malam di luar', 210000, 'Tunai'],
  ['2026-10-14', 'expense', 'kesehatan', 'Vitamin & obat flu', 145000, 'Tunai'],
  ['2026-10-15', 'expense', 'tabungan', 'Setor dana darurat', 1000000, 'Transfer'],
  ['2026-10-16', 'expense', 'belanja', 'Belanja mingguan Pasar Minggu', 590000, 'Tunai'],
  ['2026-10-18', 'expense', 'transport', 'Servis motor berkala', 350000, 'Tunai'],
  ['2026-10-20', 'income', 'usaha', 'Jualan kue — pesanan kantor', 1050000, 'Transfer'],
  ['2026-10-21', 'expense', 'hiburan', 'Langganan streaming keluarga', 165000, 'E-wallet'],
  ['2026-10-23', 'expense', 'belanja', 'Sayur, buah & lauk pauk', 480000, 'Tunai'],
  ['2026-10-25', 'expense', 'sekolah', 'Les matematika Anisa', 400000, 'Transfer'],
  ['2026-10-27', 'expense', 'listrik-air', 'Tagihan air PAM Jaya', 178000, 'Transfer'],
  ['2026-10-28', 'expense', 'tabungan', 'Setor tabungan pendidikan', 750000, 'Transfer'],
  ['2026-10-30', 'expense', 'belanja', 'Beras 10 kg & kebutuhan dapur', 390000, 'Tunai'],
];

/** Pola belanja bulanan untuk bulan-bulan lama (Juni–September 2026).
    [kategori, keterangan, jumlah dasar] — jumlah dijitter deterministik. */
const HISTORY_PATTERN = [
  ['belanja', 'Belanja mingguan Pasar Minggu', 620000],
  ['belanja', 'Belanja bulanan supermarket', 1150000],
  ['belanja', 'Sayur & buah pasar pagi', 240000],
  ['listrik-air', 'Token listrik PLN', 500000],
  ['listrik-air', 'Tagihan air PAM Jaya', 180000],
  ['internet', 'Paket internet IndiHome', 385000],
  ['transport', 'Bensin Pertalite motor', 115000],
  ['transport', 'Ojek online', 90000],
  ['sekolah', 'SPP sekolah Anisa', 1250000],
  ['sekolah', 'Les & buku sekolah', 320000],
  ['makan-luar', 'Makan di luar sekeluarga', 150000],
  ['kesehatan', 'Obat & periksa kesehatan', 160000],
  ['hiburan', 'Hiburan keluarga', 240000],
  ['cicilan', 'Cicilan motor', 1150000],
  ['tabungan', 'Setor dana darurat', 1000000],
  ['tabungan', 'Setor tabungan pendidikan', 500000],
  ['rumah', 'Perawatan rumah', 220000],
  ['pakaian', 'Pakaian keluarga', 260000],
  ['lainnya', 'Keperluan lain-lain', 140000],
];

/** PRNG deterministik (mulberry32) agar riwayat lama sama di tiap muat ulang. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bangun transaksi Juni–September 2026 dari pola di atas (deterministik). */
function buildHistory() {
  const rows = [];
  const months = ['2026-06', '2026-07', '2026-08', '2026-09'];
  months.forEach((month, mi) => {
    const rand = mulberry32(202606 + mi);
    rows.push({ date: `${month}-01`, type: 'income', categoryId: 'gaji', description: 'Gaji bulanan — PT Nusantara Jaya', amount: 12500000, method: 'Transfer' });
    rows.push({ date: `${month}-01`, type: 'income', categoryId: 'gaji', description: 'Tunjangan transportasi', amount: 1500000, method: 'Transfer' });
    const usaha = 1800000 + Math.floor(rand() * 900000);
    rows.push({ date: `${month}-12`, type: 'income', categoryId: 'usaha', description: 'Jualan kue — pesanan bulan ini', amount: Math.round(usaha / 10000) * 10000, method: 'Transfer' });
    HISTORY_PATTERN.forEach(([cat, desc, base]) => {
      if (rand() < 0.12) return; // sesekali satu pos tidak ada di bulan itu
      const day = 2 + Math.floor(rand() * 27);
      const jitter = 0.85 + rand() * 0.3;
      const amount = Math.round((base * jitter) / 1000) * 1000;
      const methodRoll = rand();
      const method = methodRoll < 0.5 ? 'Tunai' : methodRoll < 0.75 ? 'Transfer' : 'E-wallet';
      rows.push({
        date: `${month}-${String(day).padStart(2, '0')}`,
        type: 'expense', categoryId: cat, description: desc, amount, method,
      });
    });
  });
  return rows;
}

function seedState() {
  const transactions = [];
  let n = 1;
  const push = (row) => {
    const [date, type, categoryId, description, amount, method] = row;
    transactions.push({ id: `t${n++}`, date, type, categoryId, description, amount, method });
  };
  buildHistory().forEach((t) => transactions.push({ id: `t${n++}`, ...t }));
  SEED_ROWS.forEach(push);
  return {
    version: 1,
    nextId: n,
    categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
    goals: JSON.parse(JSON.stringify(DEFAULT_GOALS)),
    transactions,
  };
}

/* ---------------- penyimpanan ---------------- */
let memoryState = null;

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch (e) { /* penyimpanan tidak tersedia — pakai memori */ }
  if (memoryState) return memoryState;
  memoryState = seedState();
  return memoryState;
}

export function saveState(state) {
  memoryState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) { /* abaikan: data tetap hidup di memori sesi ini */ }
}

export function resetState() {
  memoryState = seedState();
  try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* abaikan */ }
  return memoryState;
}

/* ---------------- pembantu tanggal & agregat ---------------- */
export const monthKey = (dateStr) => dateStr.slice(0, 7);
export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export function monthLabel(key) {
  const [y, m] = key.split('-');
  return `${MONTH_NAMES[Number(m) - 1]} ${y}`;
}
export function prevMonth(key) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export function nextMonth(key) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export function monthKeys(state) {
  const set = new Set(state.transactions.map((t) => monthKey(t.date)));
  set.add(CURRENT_MONTH);
  return [...set].sort();
}
export function monthTotals(state, key) {
  let income = 0, expense = 0;
  for (const t of state.transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === 'income') income += t.amount; else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}
export function categorySpent(state, categoryId, key) {
  let sum = 0;
  for (const t of state.transactions) {
    if (t.type === 'expense' && t.categoryId === categoryId && monthKey(t.date) === key) sum += t.amount;
  }
  return sum;
}
export function categoryOf(state, id) {
  return state.categories.find((c) => c.id === id) || { id, name: 'Tanpa Kategori', icon: '📦', color: '#9e9e9e', type: 'expense', budget: 0 };
}

/** Progres sebuah tujuan: persen (0–100) dan sisa yang kurang. */
export function goalProgress(goal) {
  const pct = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
  return { pct, remaining: Math.max(0, goal.target - goal.saved), done: goal.saved >= goal.target };
}

/** n kunci bulan terakhir yang berakhir di `endMonth`, urut menaik. */
export function monthRange(endMonth, n) {
  const keys = [];
  let k = endMonth;
  for (let i = 0; i < n; i++) { keys.unshift(k); k = prevMonth(k); }
  return keys;
}

/* ---------------- CRUD ---------------- */
export function addTransaction(state, tx) {
  const item = { id: `t${state.nextId++}`, ...tx };
  state.transactions.push(item);
  saveState(state);
  return item;
}
export function updateTransaction(state, id, patch) {
  const item = state.transactions.find((t) => t.id === id);
  if (!item) return null;
  Object.assign(item, patch);
  saveState(state);
  return item;
}
export function deleteTransaction(state, id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i < 0) return false;
  state.transactions.splice(i, 1);
  saveState(state);
  return true;
}
export function addCategory(state, cat) {
  const item = { id: `c${state.nextId++}`, budget: 0, type: 'expense', icon: '📦', color: '#5b8def', ...cat };
  state.categories.push(item);
  saveState(state);
  return item;
}
export function updateCategory(state, id, patch) {
  const item = state.categories.find((c) => c.id === id);
  if (!item) return null;
  Object.assign(item, patch);
  saveState(state);
  return item;
}
export function deleteCategory(state, id) {
  if (state.transactions.some((t) => t.categoryId === id)) return false;
  const i = state.categories.findIndex((c) => c.id === id);
  if (i < 0) return false;
  state.categories.splice(i, 1);
  saveState(state);
  return true;
}
export function addGoal(state, goal) {
  const item = { id: `g${state.nextId++}`, saved: 0, icon: '🎯', color: '#0f5d4f', ...goal };
  state.goals.push(item);
  saveState(state);
  return item;
}
export function updateGoal(state, id, patch) {
  const item = state.goals.find((g) => g.id === id);
  if (!item) return null;
  Object.assign(item, patch);
  saveState(state);
  return item;
}
export function deleteGoal(state, id) {
  const i = state.goals.findIndex((g) => g.id === id);
  if (i < 0) return false;
  state.goals.splice(i, 1);
  saveState(state);
  return true;
}
/** Menambah dana ke tujuan; tercatat juga sebagai pengeluaran kategori Tabungan. */
export function addToGoal(state, goalId, amount, dateStr) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || amount <= 0) return null;
  goal.saved += amount;
  addTransaction(state, {
    date: dateStr || new Date().toISOString().slice(0, 10),
    type: 'expense', categoryId: 'tabungan',
    description: `Setor ${goal.name}`, amount, method: 'Transfer',
  });
  saveState(state);
  return goal;
}
