/* DompetKeluarga — format: Rupiah, tanggal, dan angka. */

const idrFull = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const idrShort = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

/** Rp12.500.000 */
export function formatIDR(n) {
  return idrFull.format(Math.round(n));
}

/** Rp12,5 jt — untuk label grafik yang sempit. */
export function formatIDRShort(n) {
  if (Math.abs(n) >= 1000000) return `Rp${(n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (Math.abs(n) >= 1000) return `Rp${Math.round(n / 1000)} rb`;
  return formatIDR(n);
}

/** 12,5 jt (tanpa Rp) — untuk sumbu grafik. */
export function formatCompact(n) {
  return idrShort.format(n);
}

/** "27 Nov 2026" dari "2026-11-27". */
export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "November 2026" dari kunci bulan "2026-11". */
export function formatMonth(key) {
  const [y, m] = key.split('-');
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

/** "Nov 26" dari kunci bulan "2026-11" — label pendek untuk sumbu grafik. */
export function formatMonthShort(key) {
  const [y, m] = key.split('-');
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${MONTHS[Number(m) - 1]} ${y.slice(2)}`;
}

/** Persen dengan satu desimal, mis. 62,5%. */
export function formatPct(part, whole) {
  if (!whole) return '0%';
  return `${((part / whole) * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
}

/** Selisih dengan tanda, mis. +Rp250.000 atau −Rp120.000. */
export function formatDiff(n) {
  if (n === 0) return 'Rp0';
  const sign = n > 0 ? '+' : '−';
  return `${sign}${formatIDR(Math.abs(n))}`;
}

/** Ambil angka dari isian jumlah (menerima "1.250.000" atau "1250000"). */
export function parseAmount(raw) {
  if (typeof raw === 'number') return Math.round(raw);
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  return cleaned === '' ? NaN : Number(cleaned);
}
