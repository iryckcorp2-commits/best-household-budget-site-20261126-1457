/* DompetKeluarga — views: merender keenam halaman dari state.
   Semua angka dihitung dari transaksi; tidak ada angka pajangan. */
import { categoryOf, categorySpent, goalProgress, monthKey, monthLabel, monthRange, monthTotals, prevMonth } from './data.js';
import { formatDate, formatDiff, formatIDR, formatIDRShort, formatMonth, formatMonthShort, formatPct } from './format.js';
import { drawDonut, drawTrend } from './charts.js';

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function txAmountClass(t) { return t.type === 'income' ? 'plus' : 'minus'; }
function txAmountText(t) { return (t.type === 'income' ? '+' : '−') + formatIDR(t.amount); }

function recentTransactions(state, month, n) {
  return state.transactions
    .filter((t) => monthKey(t.date) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, n);
}

/* ---------------- Dashboard ---------------- */
export function renderDashboard(state, month) {
  const totals = monthTotals(state, month);
  const prev = monthTotals(state, prevMonth(month));
  const rate = totals.income > 0 ? ((totals.balance / totals.income) * 100) : 0;

  document.getElementById('dashboard-period').textContent =
    `Ringkasan keuangan keluarga bulan ${formatMonth(month)}.`;
  document.getElementById('stat-income').textContent = formatIDR(totals.income);
  document.getElementById('stat-income-note').textContent =
    prev.income ? `${formatDiff(totals.income - prev.income)} dari bulan lalu` : 'Bulan pertama yang tercatat';
  document.getElementById('stat-expense').textContent = formatIDR(totals.expense);
  document.getElementById('stat-expense-note').textContent =
    prev.expense ? `${formatDiff(totals.expense - prev.expense)} dari bulan lalu` : 'Bulan pertama yang tercatat';
  document.getElementById('stat-balance').textContent = formatIDR(totals.balance);
  document.getElementById('stat-balance-note').textContent =
    totals.balance >= 0 ? 'Sisa untuk ditabung bulan ini' : 'Pengeluaran melebihi pemasukan!';
  document.getElementById('stat-rate').textContent = `${rate.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
  document.getElementById('stat-rate-note').textContent =
    rate >= 20 ? 'Di atas target tabungan 20%' : rate >= 10 ? 'Di bawah target tabungan 20%' : 'Perlu menekan pengeluaran';

  const expenseCats = state.categories.filter((c) => c.type === 'expense');
  const spent = expenseCats
    .map((c) => ({ cat: c, spent: categorySpent(state, c.id, month) }))
    .filter((x) => x.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);
  const maxSpent = Math.max(1, ...spent.map((x) => Math.max(x.spent, x.cat.budget)));
  document.getElementById('dashboard-category-bars').innerHTML = spent.length === 0
    ? '<p class="empty-note">Belum ada pengeluaran di bulan ini.</p>'
    : spent.map(({ cat, spent: s }) => {
        const over = s > cat.budget;
        return `<div class="bar-row">
          <span class="bar-name">${cat.icon} ${escapeHtml(cat.name)}</span>
          <span class="bar-amount">${formatIDR(s)}</span>
          <span class="bar-track"><span class="bar-fill${over ? ' over' : ''}" style="width:${Math.min(100, (s / maxSpent) * 100)}%"></span></span>
          <span class="bar-note">Batas ${formatIDR(cat.budget)} · ${over ? `melebihi ${formatIDR(s - cat.budget)}` : `sisa ${formatIDR(cat.budget - s)}`}</span>
        </div>`;
      }).join('');

  const overCats = expenseCats.filter((c) => categorySpent(state, c.id, month) > c.budget);
  const biggest = spent[0];
  const goalsDone = state.goals.filter((g) => g.saved >= g.target).length;
  const health = [];
  health.push({
    cls: rate >= 20 ? 'ok' : rate >= 10 ? 'warn' : 'bad',
    text: rate >= 20
      ? `Tingkat tabungan ${rate.toLocaleString('id-ID', { maximumFractionDigits: 1 })}% — bagus, di atas target 20%.`
      : `Tingkat tabungan ${rate.toLocaleString('id-ID', { maximumFractionDigits: 1 })}% — target keluarga 20%.`,
  });
  health.push({
    cls: overCats.length === 0 ? 'ok' : 'bad',
    text: overCats.length === 0
      ? 'Semua kategori masih dalam batas bulanan.'
      : `${overCats.length} kategori melewati batas: ${overCats.map((c) => escapeHtml(c.name)).join(', ')}.`,
  });
  if (biggest) {
    health.push({
      cls: 'warn',
      text: `Pengeluaran terbesar: ${escapeHtml(biggest.cat.name)} sebesar ${formatIDR(biggest.spent)} (${formatPct(biggest.spent, totals.expense)} dari total pengeluaran).`,
    });
  }
  health.push({
    cls: goalsDone === state.goals.length ? 'ok' : 'warn',
    text: `${goalsDone} dari ${state.goals.length} tujuan tabungan sudah tercapai.`,
  });
  document.getElementById('dashboard-health').innerHTML =
    health.map((h) => `<li><span class="health-dot ${h.cls}" aria-hidden="true"></span><span>${h.text}</span></li>`).join('');

  document.getElementById('dashboard-recent').innerHTML =
    recentTransactions(state, month, 6).map((t) => {
      const cat = categoryOf(state, t.categoryId);
      return `<li>
        <span><span class="tx-desc">${escapeHtml(t.description)}</span><br>
        <span class="tx-meta">${formatDate(t.date)} · ${cat.icon} ${escapeHtml(cat.name)} · ${escapeHtml(t.method)}</span></span>
        <span class="tx-amt ${txAmountClass(t)}">${txAmountText(t)}</span>
      </li>`;
    }).join('') || '<li>Tidak ada transaksi bulan ini.</li>';

  document.getElementById('dashboard-goals').innerHTML = state.goals.map((g) => {
    const { pct } = goalProgress(g);
    return `<div class="goal-mini">
      <div class="goal-top"><span class="goal-name">${g.icon} ${escapeHtml(g.name)}</span><span class="goal-pct">${pct}%</span></div>
      <div class="progress${pct >= 100 ? ' done' : ''}"><span style="width:${pct}%"></span></div>
      <div class="goal-top"><span>${formatIDR(g.saved)} dari ${formatIDR(g.target)}</span></div>
    </div>`;
  }).join('');
}

/* ---------------- Transaksi ---------------- */
export function renderTransactions(state, filters) {
  const { month, type, category, search } = filters;
  const q = search.trim().toLowerCase();
  const rows = state.transactions
    .filter((t) => (month === 'all' || monthKey(t.date) === month))
    .filter((t) => (type === 'all' || t.type === type))
    .filter((t) => (category === 'all' || t.categoryId === category))
    .filter((t) => !q || t.description.toLowerCase().includes(q) || categoryOf(state, t.categoryId).name.toLowerCase().includes(q))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  let income = 0, expense = 0;
  for (const t of rows) { if (t.type === 'income') income += t.amount; else expense += t.amount; }
  document.getElementById('tx-summary').textContent =
    `${rows.length} transaksi · Pemasukan ${formatIDR(income)} · Pengeluaran ${formatIDR(expense)} · Selisih ${formatDiff(income - expense)}`;
  document.getElementById('tx-tbody').innerHTML = rows.map((t) => {
    const cat = categoryOf(state, t.categoryId);
    return `<tr>
      <td>${formatDate(t.date)}</td>
      <td>${escapeHtml(t.description)}<br><span class="tx-meta">${escapeHtml(t.method)}</span></td>
      <td><span class="cat-chip" style="background:${cat.color}22;color:${cat.color}">${cat.icon} ${escapeHtml(cat.name)}</span></td>
      <td>${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
      <td class="num ${t.type === 'income' ? 'amt-in' : 'amt-out'}">${txAmountText(t)}</td>
      <td><span class="row-actions">
        <button class="btn btn-small" type="button" data-action="edit-tx" data-id="${t.id}">Ubah</button>
        <button class="btn btn-small btn-danger" type="button" data-action="delete-tx" data-id="${t.id}">Hapus</button>
      </span></td>
    </tr>`;
  }).join('');
  document.getElementById('tx-empty').hidden = rows.length !== 0;
}

/* ---------------- Kategori ---------------- */
export function renderCategories(state, month) {
  const expenseCats = state.categories.filter((c) => c.type === 'expense');
  const incomeCats = state.categories.filter((c) => c.type === 'income');
  const totalBudget = expenseCats.reduce((s, c) => s + c.budget, 0);
  const totalSpent = expenseCats.reduce((s, c) => s + categorySpent(state, c.id, month), 0);
  document.getElementById('cat-total-note').textContent =
    `Total batas ${formatIDR(totalBudget)} · terpakai ${formatIDR(totalSpent)} (${formatPct(totalSpent, totalBudget)}) bulan ${formatMonth(month)}.`;
  const card = (c) => {
    const spent = categorySpent(state, c.id, month);
    const pct = c.budget > 0 ? Math.min(100, Math.round((spent / c.budget) * 100)) : 0;
    const over = spent > c.budget;
    return `<article class="card cat-card">
      <span class="cat-icon" aria-hidden="true">${c.icon}</span>
      <h3>${escapeHtml(c.name)}</h3>
      <p class="cat-budget-line"><span>Terpakai</span><span class="num"><strong>${formatIDR(spent)}</strong></span></p>
      <p class="cat-budget-line"><span>Batas bulanan</span><span class="num">${formatIDR(c.budget)}</span></p>
      <div class="progress"><span class="${over ? 'over' : ''}" style="width:${pct}%;${over ? 'background:#e2603f' : ''}"></span></div>
      <p class="cat-budget-line"><span>${over ? 'Melebihi batas' : 'Sisa batas'}</span><span class="num">${formatIDR(Math.abs(c.budget - spent))}</span></p>
      ${over ? `<p class="over-note">Melebihi batas ${formatIDR(spent - c.budget)} bulan ini.</p>` : ''}
      <div class="cat-actions">
        <button class="btn btn-small" type="button" data-action="edit-cat" data-id="${c.id}">Ubah Batas</button>
        <button class="btn btn-small btn-danger" type="button" data-action="delete-cat" data-id="${c.id}">Hapus</button>
      </div>
    </article>`;
  };
  document.getElementById('category-grid').innerHTML =
    `<h2 class="full" style="grid-column:1/-1">Pengeluaran</h2>` +
    expenseCats.map(card).join('') +
    `<h2 class="full" style="grid-column:1/-1">Pemasukan</h2>` +
    incomeCats.map((c) => `<article class="card cat-card">
      <span class="cat-icon" aria-hidden="true">${c.icon}</span>
      <h3>${escapeHtml(c.name)}</h3>
      <p class="cat-budget-line"><span>Diterima bulan ini</span><span class="num"><strong>${formatIDR(state.transactions.filter((t) => t.type === 'income' && t.categoryId === c.id && monthKey(t.date) === month).reduce((s, t) => s + t.amount, 0))}</strong></span></p>
      <div class="cat-actions">
        <button class="btn btn-small" type="button" data-action="edit-cat" data-id="${c.id}">Ubah Nama</button>
        <button class="btn btn-small btn-danger" type="button" data-action="delete-cat" data-id="${c.id}">Hapus</button>
      </div>
    </article>`).join('');
}

/* ---------------- Bulanan ---------------- */
export function renderMonthly(state, month) {
  const totals = monthTotals(state, month);
  const prev = monthTotals(state, prevMonth(month));
  document.getElementById('monthly-income').textContent = formatIDR(totals.income);
  document.getElementById('monthly-income-diff').textContent = prev.income
    ? `${formatDiff(totals.income - prev.income)} dari ${monthLabel(prevMonth(month))}` : '—';
  document.getElementById('monthly-expense').textContent = formatIDR(totals.expense);
  document.getElementById('monthly-expense-diff').textContent = prev.expense
    ? `${formatDiff(totals.expense - prev.expense)} dari ${monthLabel(prevMonth(month))}` : '—';
  document.getElementById('monthly-balance').textContent = formatIDR(totals.balance);
  document.getElementById('monthly-balance-diff').textContent = prev.income || prev.expense
    ? `${formatDiff(totals.balance - prev.balance)} dari bulan lalu` : '—';

  const rows = state.categories.filter((c) => c.type === 'expense').map((c) => {
    const now = categorySpent(state, c.id, month);
    const before = categorySpent(state, c.id, prevMonth(month));
    return { cat: c, now, before, diff: now - before };
  }).filter((r) => r.now > 0 || r.before > 0)
    .sort((a, b) => b.now - a.now);
  document.getElementById('monthly-tbody').innerHTML = rows.map(({ cat, now, before, diff }) => {
    const cls = diff > 0 ? 'diff-up' : diff < 0 ? 'diff-down' : 'diff-flat';
    return `<tr>
      <td>${cat.icon} ${escapeHtml(cat.name)}</td>
      <td class="num">${formatIDR(now)}</td>
      <td class="num">${formatIDR(before)}</td>
      <td class="num ${cls}">${formatDiff(diff)}</td>
      <td class="num">${formatIDR(cat.budget)}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="5">Tidak ada pengeluaran di dua bulan ini.</td></tr>';

  const keys = monthRange(month, 6);
  const points = keys.map((k) => {
    const t = monthTotals(state, k);
    return { label: formatMonthShort(k), income: t.income, expense: t.expense };
  });
  drawTrend(document.getElementById('monthly-trend'), points);
  const best = points.reduce((a, p) => (p.income - p.expense > a.income - a.expense ? p : a), points[0]);
  document.getElementById('monthly-trend-note').textContent =
    `Enam bulan hingga ${formatMonth(month)}. Sisa terbesar ${formatIDRShort(best.income - best.expense)} pada ${monthLabel(keys[points.indexOf(best)])}.`;
}

/* ---------------- Ringkasan ---------------- */
export function renderSummary(state, month) {
  document.getElementById('summary-period').textContent =
    `Ke mana perginya uang keluarga bulan ${formatMonth(month)}.`;
  const totals = monthTotals(state, month);
  const slices = state.categories.filter((c) => c.type === 'expense')
    .map((c) => ({ label: c.name, value: categorySpent(state, c.id, month), color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  drawDonut(document.getElementById('summary-donut'), slices);
  document.getElementById('summary-legend').innerHTML = slices.map((s) =>
    `<li><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)}<span class="legend-amt">${formatPct(s.value, totals.expense)}</span></li>`).join('');

  const top = state.transactions
    .filter((t) => t.type === 'expense' && monthKey(t.date) === month)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);
  document.getElementById('summary-top').innerHTML = top.map((t) =>
    `<li><span>${escapeHtml(t.description)} <span class="tx-meta">· ${formatDate(t.date)}</span></span><span class="top-amt">${formatIDR(t.amount)}</span></li>`).join('')
    || '<li>Tidak ada pengeluaran bulan ini.</li>';

  const keys = monthRange(month, 6);
  const points = keys.map((k) => {
    const t = monthTotals(state, k);
    return { label: formatMonthShort(k), income: t.income, expense: t.expense };
  });
  drawTrend(document.getElementById('summary-trend'), points);
  const avgExpense = points.reduce((s, p) => s + p.expense, 0) / points.length;
  document.getElementById('summary-trend-note').textContent =
    `Rata-rata pengeluaran 6 bulan: ${formatIDR(Math.round(avgExpense))} per bulan.`;

  const insights = [];
  if (slices.length > 0) {
    const topCat = slices[0];
    insights.push(`${escapeHtml(topCat.label)} adalah pos terbesar bulan ini: ${formatIDR(topCat.value)} atau ${formatPct(topCat.value, totals.expense)} dari semua pengeluaran.`);
  }
  const over = state.categories.filter((c) => c.type === 'expense' && categorySpent(state, c.id, month) > c.budget);
  insights.push(over.length === 0
    ? 'Semua kategori masih dalam batas — tidak ada pos yang bocor bulan ini.'
    : `Perhatikan ${over.map((c) => escapeHtml(c.name)).join(', ')} yang melewati batas bulan ini; pangkas dari pos itu bulan depan.`);
  const rate = totals.income > 0 ? (totals.balance / totals.income) * 100 : 0;
  insights.push(rate >= 20
    ? `Tingkat tabungan ${rate.toLocaleString('id-ID', { maximumFractionDigits: 1 })}% sudah di atas target 20% — pertahankan.`
    : `Tingkat tabungan ${rate.toLocaleString('id-ID', { maximumFractionDigits: 1 })}% masih di bawah target 20%. Menabung ${formatIDR(Math.round(totals.income * 0.2) - totals.balance)} lagi akan mencapai target.`);
  const prev = monthTotals(state, prevMonth(month));
  if (prev.expense > 0) {
    const change = totals.expense - prev.expense;
    insights.push(change <= 0
      ? `Pengeluaran turun ${formatIDR(Math.abs(change))} dibanding bulan lalu — bagus.`
      : `Pengeluaran naik ${formatIDR(change)} dibanding bulan lalu; cek kategori yang naik di halaman Bulanan.`);
  }
  document.getElementById('summary-insights').innerHTML = insights.map((s) => `<li>${s}</li>`).join('');
}

/* ---------------- Tujuan ---------------- */
export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const done = state.goals.filter((g) => g.saved >= g.target).length;
  document.getElementById('goals-total-saved').textContent = formatIDR(totalSaved);
  document.getElementById('goals-total-note').textContent = `Dari ${state.goals.length} tujuan aktif`;
  document.getElementById('goals-total-target').textContent = formatIDR(totalTarget);
  document.getElementById('goals-total-pct').textContent = `${formatPct(totalSaved, totalTarget)} dari total target`;
  document.getElementById('goals-done-count').textContent = `${done} dari ${state.goals.length}`;
  document.getElementById('goals-done-note').textContent = done === state.goals.length ? 'Semua tujuan tercapai!' : 'Masih ada tujuan yang dikejar';

  document.getElementById('goal-grid').innerHTML = state.goals.map((g) => {
    const { pct, remaining } = goalProgress(g);
    return `<article class="card goal-card${pct >= 100 ? ' done' : ''}">
      <span class="goal-icon" aria-hidden="true">${g.icon}</span>
      <h3>${escapeHtml(g.name)}</h3>
      <p class="goal-deadline">Target ${formatDate(g.deadline)}</p>
      <p class="goal-line"><span>Terkumpul</span><span class="num"><strong>${formatIDR(g.saved)}</strong> dari ${formatIDR(g.target)}</span></p>
      <div class="progress${pct >= 100 ? ' done' : ''}"><span style="width:${pct}%"></span></div>
      <p class="goal-line"><span>Progres</span><span class="num">${pct}%${remaining > 0 ? ` · kurang ${formatIDRShort(remaining)}` : ' · tercapai!'}</span></p>
      <div class="goal-actions">
        <button class="btn btn-small btn-primary" type="button" data-action="add-funds" data-id="${g.id}">+ Tambah Dana</button>
        <button class="btn btn-small" type="button" data-action="edit-goal" data-id="${g.id}">Ubah</button>
        <button class="btn btn-small btn-danger" type="button" data-action="delete-goal" data-id="${g.id}">Hapus</button>
      </div>
    </article>`;
  }).join('');
}
