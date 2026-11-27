/* DompetKeluarga — grafik kanvas: donat, batang, dan tren.
   Tanpa pustaka luar; digambar langsung dengan Canvas 2D. */

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width || canvas.width));
  const h = Math.max(1, Math.round((canvas.height / canvas.width) * w));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

const FONT = '600 12px "Segoe UI", system-ui, sans-serif';
const FONT_BIG = '800 15px "Segoe UI", system-ui, sans-serif';

/** Donat pengeluaran: slices = [{label, value, color}]. */
export function drawDonut(canvas, slices) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = w / 2, cy = h / 2;
  const outer = Math.min(w, h) / 2 - 14;
  const inner = outer * 0.58;
  if (total <= 0) {
    ctx.fillStyle = '#5d6f6a';
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran bulan ini.', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const span = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + span);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += span;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1e2a28';
  ctx.font = FONT_BIG;
  ctx.textAlign = 'center';
  ctx.fillText('Total', cx, cy - 6);
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(shortMoney(total), cx, cy + 14);
}

function shortMoney(n) {
  if (n === 0) return 'Rp0';
  if (n >= 1000000) return `Rp${(n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  return `Rp${Math.round(n / 1000)} rb`;
}

/** Batang horizontal berlabel: rows = [{label, value, color, max}]. */
export function drawBars(canvas, rows, maxValue) {
  const { ctx, w } = setupCanvas(canvas);
  const rowH = 30;
  const h = rows.length * rowH + 8;
  const dpr = window.devicePixelRatio || 1;
  canvas.style.height = `${h}px`;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const max = maxValue || Math.max(1, ...rows.map((r) => r.value));
  const labelW = 110;
  const valueW = 86;
  const barX = labelW + 8;
  const barW = Math.max(40, w - barX - valueW - 8);
  ctx.font = FONT;
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#1e2a28';
    ctx.textAlign = 'left';
    ctx.fillText(r.label.length > 14 ? r.label.slice(0, 13) + '…' : r.label, 0, y + 13);
    ctx.fillStyle = '#efe9dc';
    ctx.beginPath();
    ctx.roundRect(barX, y + 2, barW, 12, 6);
    ctx.fill();
    const fillW = Math.max(2, (r.value / max) * barW);
    ctx.fillStyle = r.color;
    ctx.beginPath();
    ctx.roundRect(barX, y + 2, fillW, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#1e2a28';
    ctx.textAlign = 'right';
    ctx.fillText(shortMoney(r.value), w, y + 13);
  });
}

/** Tren 6 bulan: batang ganda pemasukan (hijau) vs pengeluaran (koral).
    points = [{label, income, expense}]. */
export function drawTrend(canvas, points) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 58, padB = 26, padT = 14, padR = 10;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const max = Math.max(1, ...points.flatMap((p) => [p.income, p.expense]));
  const niceMax = Math.ceil(max / 5000000) * 5000000;
  ctx.font = FONT;
  ctx.fillStyle = '#5d6f6a';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const v = (niceMax / 4) * g;
    const y = padT + plotH - (v / niceMax) * plotH;
    ctx.strokeStyle = '#e4ddd0';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(shortMoney(v), padL - 8, y + 4);
  }
  const slot = plotW / points.length;
  const barW = Math.min(26, slot / 3.2);
  points.forEach((p, i) => {
    const cx = padL + slot * i + slot / 2;
    const inH = (p.income / niceMax) * plotH;
    const outH = (p.expense / niceMax) * plotH;
    ctx.fillStyle = '#2e7d52';
    ctx.beginPath();
    ctx.roundRect(cx - barW - 3, padT + plotH - inH, barW, inH, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#e2603f';
    ctx.beginPath();
    ctx.roundRect(cx + 3, padT + plotH - outH, barW, outH, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#1e2a28';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, cx, h - 8);
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#2e7d52';
    ctx.fillText(shortMoney(p.income), cx - barW / 2 - 3, padT + plotH - inH - 5);
    ctx.fillStyle = '#b3372a';
    ctx.fillText(shortMoney(p.expense), cx + barW / 2 + 3, padT + plotH - outH - 5);
    ctx.font = FONT;
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2e7d52';
  ctx.fillRect(padL, 0, 10, 10);
  ctx.fillStyle = '#1e2a28';
  ctx.fillText('Pemasukan', padL + 14, 10);
  ctx.fillStyle = '#e2603f';
  ctx.fillRect(padL + 108, 0, 10, 10);
  ctx.fillStyle = '#1e2a28';
  ctx.fillText('Pengeluaran', padL + 122, 10);
}
