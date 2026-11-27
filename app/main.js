/* DompetKeluarga — main: router hash, filter, modal form, dan init. */
import {
  CURRENT_MONTH, addCategory, addGoal, addToGoal, addTransaction,
  categoryOf, deleteCategory, deleteGoal, deleteTransaction, loadState,
  monthKeys, monthLabel, updateCategory, updateGoal, updateTransaction,
} from './data.js';
import { formatIDR, parseAmount } from './format.js';
import { escapeHtml, renderCategories, renderDashboard, renderGoals, renderMonthly, renderSummary, renderTransactions } from './views.js';

const state = loadState();
const $ = (id) => document.getElementById(id);

const ROUTES = ['dashboard', 'transaksi', 'kategori', 'bulanan', 'ringkasan', 'tujuan'];
let currentRoute = 'dashboard';
let currentMonth = CURRENT_MONTH;
const txFilters = { month: CURRENT_MONTH, type: 'all', category: 'all', search: '' };

/* ---------------- toast & modal ---------------- */
let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

function openModal(title, bodyHtml) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = bodyHtml;
  $('modal-backdrop').hidden = false;
  const first = $('modal-body').querySelector('input, select, textarea');
  if (first) first.focus();
}
function closeModal() {
  $('modal-backdrop').hidden = true;
  $('modal-body').innerHTML = '';
}

/* ---------------- month pickers ---------------- */
function fillMonthSelect(select, includeAll) {
  const keys = monthKeys(state);
  const current = select.value || currentMonth;
  select.innerHTML = (includeAll ? '<option value="all">Semua bulan</option>' : '') +
    keys.map((k) => `<option value="${k}">${monthLabel(k)}</option>`).join('');
  if (keys.includes(current)) select.value = current;
  else select.value = keys[keys.length - 1];
}
function syncMonthPickers() {
  for (const id of ['dashboard-month', 'cat-month', 'monthly-month', 'summary-month']) {
    const sel = $(id);
    fillMonthSelect(sel, false);
    sel.value = currentMonth;
  }
  const txMonth = $('tx-filter-month');
  fillMonthSelect(txMonth, true);
  txMonth.value = txFilters.month;
}

/* ---------------- router ---------------- */
function currentHashRoute() {
  const h = window.location.hash.replace(/^#\/?/, '');
  return ROUTES.includes(h) ? h : 'dashboard';
}
function renderRoute() {
  currentRoute = currentHashRoute();
  for (const r of ROUTES) {
    $(`page-${r}`).hidden = r !== currentRoute;
    document.querySelector(`[data-nav="${r}"]`)?.classList.toggle('active', r === currentRoute);
  }
  if (currentRoute === 'dashboard') renderDashboard(state, currentMonth);
  if (currentRoute === 'transaksi') renderTransactions(state, txFilters);
  if (currentRoute === 'kategori') renderCategories(state, currentMonth);
  if (currentRoute === 'bulanan') renderMonthly(state, currentMonth);
  if (currentRoute === 'ringkasan') renderSummary(state, currentMonth);
  if (currentRoute === 'tujuan') renderGoals(state);
  window.scrollTo(0, 0);
}

/* ---------------- form transaksi ---------------- */
const METHOD_OPTIONS = ['Tunai', 'Transfer', 'E-wallet'];
const ICON_OPTIONS = ['🛒', '💡', '📶', '🚌', '🎒', '🍜', '💊', '🎬', '👕', '🏠', '🏍️', '💰', '📦', '💼', '🧺', '🎁', '🎯', '🛟', '🏖️', '🍳', '🎓'];
const COLOR_OPTIONS = ['#2e7d52', '#0f5d4f', '#f2a33c', '#e2603f', '#5b8def', '#7b5ea7', '#c95d7f', '#4a9e8f', '#8a6d3b', '#546e7a'];

function categoryOptions(type, selectedId) {
  return state.categories.filter((c) => c.type === type)
    .map((c) => `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${c.icon} ${escapeHtml(c.name)}</option>`).join('');
}

function openTxForm(existing) {
  const tx = existing || {
    date: new Date().toISOString().slice(0, 10),
    type: 'expense', categoryId: 'belanja', description: '', amount: '', method: 'Tunai',
  };
  const cats = state.categories.filter((c) => c.type === tx.type);
  const catId = cats.some((c) => c.id === tx.categoryId) ? tx.categoryId : cats[0]?.id;
  openModal(existing ? 'Ubah Transaksi' : 'Tambah Transaksi', `
    <form id="tx-form" novalidate>
      <p class="form-error" id="tx-form-error" hidden></p>
      <div class="form-grid">
        <label>Tanggal<input type="date" name="date" value="${tx.date}" required></label>
        <label>Jenis
          <select name="type" id="tx-form-type">
            <option value="expense"${tx.type === 'expense' ? ' selected' : ''}>Pengeluaran</option>
            <option value="income"${tx.type === 'income' ? ' selected' : ''}>Pemasukan</option>
          </select>
        </label>
        <label>Kategori<select name="categoryId" id="tx-form-category">${categoryOptions(tx.type, catId)}</select></label>
        <label>Cara bayar
          <select name="method">${METHOD_OPTIONS.map((m) => `<option${m === tx.method ? ' selected' : ''}>${m}</option>`).join('')}</select>
        </label>
        <label class="full">Keterangan<input type="text" name="description" value="${escapeHtml(tx.description)}" placeholder="cth: Belanja mingguan Pasar Minggu" maxlength="120" required></label>
        <label class="full">Jumlah (Rp)<input type="number" name="amount" value="${tx.amount}" min="1" step="1" placeholder="cth: 250000" required></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" type="button" data-close-modal>Batal</button>
        <button class="btn btn-primary" type="submit">${existing ? 'Simpan Perubahan' : 'Tambah Transaksi'}</button>
      </div>
    </form>`);
  $('tx-form-type').addEventListener('change', (e) => {
    $('tx-form-category').innerHTML = categoryOptions(e.target.value, null);
  });
  $('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = parseAmount(fd.get('amount'));
    const description = String(fd.get('description') || '').trim();
    const err = $('tx-form-error');
    if (!description) { err.textContent = 'Keterangan wajib diisi.'; err.hidden = false; return; }
    if (!Number.isFinite(amount) || amount <= 0) { err.textContent = 'Jumlah harus angka lebih dari 0.'; err.hidden = false; return; }
    const data = {
      date: String(fd.get('date')), type: String(fd.get('type')),
      categoryId: String(fd.get('categoryId')), description, amount,
      method: String(fd.get('method')),
    };
    if (existing) {
      updateTransaction(state, existing.id, data);
      showToast('Transaksi diperbarui.');
    } else {
      addTransaction(state, data);
      showToast('Transaksi ditambahkan.');
    }
    currentMonth = data.date.slice(0, 7);
    syncMonthPickers();
    closeModal();
    renderRoute();
  });
}

/* ---------------- form kategori ---------------- */
function openCategoryForm(existing) {
  const cat = existing || { name: '', icon: '📦', color: '#5b8def', type: 'expense', budget: 0 };
  openModal(existing ? 'Ubah Kategori' : 'Tambah Kategori', `
    <form id="cat-form" novalidate>
      <p class="form-error" id="cat-form-error" hidden></p>
      <div class="form-grid">
        <label class="full">Nama kategori<input type="text" name="name" value="${escapeHtml(cat.name)}" placeholder="cth: Langganan" maxlength="40" required></label>
        <label>Ikon
          <select name="icon">${ICON_OPTIONS.map((i) => `<option${i === cat.icon ? ' selected' : ''}>${i}</option>`).join('')}</select>
        </label>
        <label>Warna
          <select name="color">${COLOR_OPTIONS.map((c) => `<option value="${c}"${c === cat.color ? ' selected' : ''}>${c}</option>`).join('')}</select>
        </label>
        ${existing ? '' : `<label>Jenis
          <select name="type" id="cat-form-type">
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
        </label>`}
        <label>Batas bulanan (Rp)<input type="number" name="budget" value="${cat.budget || 0}" min="0" step="1000"></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" type="button" data-close-modal>Batal</button>
        <button class="btn btn-primary" type="submit">${existing ? 'Simpan Perubahan' : 'Tambah Kategori'}</button>
      </div>
    </form>`);
  $('cat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name') || '').trim();
    const err = $('cat-form-error');
    if (!name) { err.textContent = 'Nama kategori wajib diisi.'; err.hidden = false; return; }
    const budget = parseAmount(fd.get('budget')) || 0;
    const data = { name, icon: String(fd.get('icon')), color: String(fd.get('color')), budget };
    if (existing) {
      updateCategory(state, existing.id, data);
      showToast('Kategori diperbarui.');
    } else {
      data.type = String(fd.get('type'));
      addCategory(state, data);
      showToast('Kategori ditambahkan.');
    }
    closeModal();
    renderRoute();
  });
}

/* ---------------- form tujuan ---------------- */
function openGoalForm(existing) {
  const g = existing || { name: '', icon: '🎯', color: '#0f5d4f', target: 0, saved: 0, deadline: '2027-06-30' };
  openModal(existing ? 'Ubah Tujuan' : 'Tambah Tujuan', `
    <form id="goal-form" novalidate>
      <p class="form-error" id="goal-form-error" hidden></p>
      <div class="form-grid">
        <label class="full">Nama tujuan<input type="text" name="name" value="${escapeHtml(g.name)}" placeholder="cth: Beli sepeda anak" maxlength="60" required></label>
        <label>Ikon
          <select name="icon">${ICON_OPTIONS.map((i) => `<option${i === g.icon ? ' selected' : ''}>${i}</option>`).join('')}</select>
        </label>
        <label>Warna
          <select name="color">${COLOR_OPTIONS.map((c) => `<option value="${c}"${c === g.color ? ' selected' : ''}>${c}</option>`).join('')}</select>
        </label>
        <label>Target (Rp)<input type="number" name="target" value="${g.target}" min="1" step="1000" required></label>
        <label>Sudah terkumpul (Rp)<input type="number" name="saved" value="${g.saved}" min="0" step="1000"></label>
        <label>Target tanggal<input type="date" name="deadline" value="${g.deadline}" required></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" type="button" data-close-modal>Batal</button>
        <button class="btn btn-primary" type="submit">${existing ? 'Simpan Perubahan' : 'Tambah Tujuan'}</button>
      </div>
    </form>`);
  $('goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name') || '').trim();
    const target = parseAmount(fd.get('target'));
    const err = $('goal-form-error');
    if (!name) { err.textContent = 'Nama tujuan wajib diisi.'; err.hidden = false; return; }
    if (!Number.isFinite(target) || target <= 0) { err.textContent = 'Target harus lebih dari 0.'; err.hidden = false; return; }
    const data = {
      name, icon: String(fd.get('icon')), color: String(fd.get('color')),
      target, saved: parseAmount(fd.get('saved')) || 0,
      deadline: String(fd.get('deadline')),
    };
    if (existing) {
      updateGoal(state, existing.id, data);
      showToast('Tujuan diperbarui.');
    } else {
      addGoal(state, data);
      showToast('Tujuan ditambahkan.');
    }
    closeModal();
    renderRoute();
  });
}

function openAddFunds(goal) {
  openModal(`Tambah Dana — ${goal.name}`, `
    <form id="funds-form" novalidate>
      <p class="form-error" id="funds-form-error" hidden></p>
      <p>Sudah terkumpul <strong>${formatIDR(goal.saved)}</strong> dari target <strong>${formatIDR(goal.target)}</strong>. Dana yang ditambahkan tercatat sebagai pengeluaran kategori Tabungan &amp; Investasi.</p>
      <div class="form-grid">
        <label>Jumlah (Rp)<input type="number" name="amount" min="1" step="1000" placeholder="cth: 500000" required></label>
        <label>Tanggal<input type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" required></label>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" type="button" data-close-modal>Batal</button>
        <button class="btn btn-primary" type="submit">Tambah Dana</button>
      </div>
    </form>`);
  $('funds-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = parseAmount(fd.get('amount'));
    const err = $('funds-form-error');
    if (!Number.isFinite(amount) || amount <= 0) { err.textContent = 'Jumlah harus lebih dari 0.'; err.hidden = false; return; }
    addToGoal(state, goal.id, amount, String(fd.get('date')));
    showToast(`Dana ${formatIDR(amount)} ditambahkan ke ${goal.name}.`);
    closeModal();
    renderRoute();
  });
}

/* ---------------- konfirmasi hapus ---------------- */
function openDeleteConfirm(title, message, onConfirm) {
  openModal(title, `
    <p>${message}</p>
    <div class="form-actions">
      <button class="btn btn-ghost" type="button" data-close-modal>Batal</button>
      <button class="btn btn-danger" type="button" id="confirm-delete">Ya, Hapus</button>
    </div>`);
  $('confirm-delete').addEventListener('click', () => {
    onConfirm();
    closeModal();
    renderRoute();
  });
}

/* ---------------- wiring ---------------- */
function wire() {
  window.addEventListener('hashchange', renderRoute);
  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-close-modal]');
    if (closer) { closeModal(); return; }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'edit-tx') {
      const tx = state.transactions.find((t) => t.id === id);
      if (tx) openTxForm(tx);
    }
    if (action === 'delete-tx') {
      const tx = state.transactions.find((t) => t.id === id);
      if (tx) openDeleteConfirm('Hapus Transaksi', `Hapus transaksi “${escapeHtml(tx.description)}” sebesar ${formatIDR(tx.amount)}? Tindakan ini tidak bisa dibatalkan.`, () => {
        deleteTransaction(state, id);
        showToast('Transaksi dihapus.');
      });
    }
    if (action === 'edit-cat') {
      const cat = state.categories.find((c) => c.id === id);
      if (cat) openCategoryForm(cat);
    }
    if (action === 'delete-cat') {
      const cat = state.categories.find((c) => c.id === id);
      if (!cat) return;
      const used = state.transactions.filter((t) => t.categoryId === id).length;
      if (used > 0) {
        openModal('Kategori Tidak Bisa Dihapus', `<p>Kategori “${escapeHtml(cat.name)}” masih dipakai ${used} transaksi. Pindahkan atau hapus dulu transaksi itu, atau ubah saja namanya.</p><div class="form-actions"><button class="btn btn-primary" type="button" data-close-modal>Mengerti</button></div>`);
        return;
      }
      openDeleteConfirm('Hapus Kategori', `Hapus kategori “${escapeHtml(cat.name)}”?`, () => {
        deleteCategory(state, id);
        showToast('Kategori dihapus.');
      });
    }
    if (action === 'add-funds') {
      const goal = state.goals.find((g) => g.id === id);
      if (goal) openAddFunds(goal);
    }
    if (action === 'edit-goal') {
      const goal = state.goals.find((g) => g.id === id);
      if (goal) openGoalForm(goal);
    }
    if (action === 'delete-goal') {
      const goal = state.goals.find((g) => g.id === id);
      if (goal) openDeleteConfirm('Hapus Tujuan', `Hapus tujuan “${escapeHtml(goal.name)}”? Dana yang sudah terkumpul tidak dikembalikan ke transaksi.`, () => {
        deleteGoal(state, id);
        showToast('Tujuan dihapus.');
      });
    }
  });

  $('modal-backdrop').addEventListener('click', (e) => { if (e.target === $('modal-backdrop')) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); return; }
    // Pintasan: tekan N (di luar isian form dan saat modal tertutup) untuk tambah transaksi cepat.
    if (e.key !== 'n' && e.key !== 'N') return;
    if (!$('modal-backdrop').hidden) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    openTxForm(null);
  });

  for (const id of ['btn-add-quick', 'btn-add-from-dashboard', 'btn-add-from-tx']) {
    $(id).addEventListener('click', () => openTxForm(null));
  }
  $('btn-add-category').addEventListener('click', () => openCategoryForm(null));
  $('btn-add-goal').addEventListener('click', () => openGoalForm(null));

  for (const id of ['dashboard-month', 'cat-month', 'monthly-month', 'summary-month']) {
    $(id).addEventListener('change', (e) => {
      currentMonth = e.target.value;
      syncMonthPickers();
      renderRoute();
    });
  }
  $('month-prev').addEventListener('click', () => {
    const keys = monthKeys(state);
    const i = keys.indexOf(currentMonth);
    if (i > 0) { currentMonth = keys[i - 1]; syncMonthPickers(); renderRoute(); }
  });
  $('month-next').addEventListener('click', () => {
    const keys = monthKeys(state);
    const i = keys.indexOf(currentMonth);
    if (i >= 0 && i < keys.length - 1) { currentMonth = keys[i + 1]; syncMonthPickers(); renderRoute(); }
  });

  $('tx-filter-month').addEventListener('change', (e) => { txFilters.month = e.target.value; renderTransactions(state, txFilters); });
  $('tx-filter-type').addEventListener('change', (e) => { txFilters.type = e.target.value; renderTransactions(state, txFilters); });
  $('tx-filter-category').addEventListener('change', (e) => { txFilters.category = e.target.value; renderTransactions(state, txFilters); });
  $('tx-filter-search').addEventListener('input', (e) => { txFilters.search = e.target.value; renderTransactions(state, txFilters); });
  $('tx-filter-reset').addEventListener('click', () => {
    txFilters.month = CURRENT_MONTH; txFilters.type = 'all'; txFilters.category = 'all'; txFilters.search = '';
    $('tx-filter-month').value = CURRENT_MONTH;
    $('tx-filter-type').value = 'all';
    $('tx-filter-category').value = 'all';
    $('tx-filter-search').value = '';
    renderTransactions(state, txFilters);
    showToast('Saringan diatur ulang.');
  });
}

/* ---------------- init ---------------- */
function init() {
  $('btn-add-quick').title = 'Tambah transaksi (pintasan: tekan N)';
  $('tx-filter-category').innerHTML = '<option value="all">Semua kategori</option>' +
    state.categories.map((c) => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join('');
  syncMonthPickers();
  wire();
  renderRoute();
}

init();
export { state };
