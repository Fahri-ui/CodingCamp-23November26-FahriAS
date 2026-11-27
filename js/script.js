/**
 * Expense & Budget Visualizer
 * script.js — single JS file per project rules
 *
 * Features:
 *  - Add / delete transactions (Item Name, Amount, Category)
 *  - Validate all inputs before adding
 *  - Persist data in localStorage
 *  - Auto-update Total Balance
 *  - Pie chart via Chart.js (spending by category)
 *  - Sort transactions (amount ↑↓, category A–Z / Z–A)
 *  - Monthly Summary with month navigation
 *  - Dark / Light mode toggle (persisted)
 */

'use strict';

/* ============================================================
   1. CONSTANTS & STATE
   ============================================================ */

const STORAGE_KEY    = 'ebv_transactions';
const THEME_KEY      = 'ebv_theme';
const CATEGORIES     = ['Food', 'Transport', 'Fun'];
const CATEGORY_COLORS = {
  Food:      '#2ec4b6',
  Transport: '#4361ee',
  Fun:       '#ff9f1c',
};
const DEFAULT_COLOR = '#a8a8b3';

/** All transactions in memory. Each item:
 *  { id: string, name: string, amount: number, category: string, date: string (ISO) }
 */
let transactions = [];

/** Chart.js instance */
let spendingChart = null;

/** Currently viewed month for Monthly Summary (Date object, day=1) */
let summaryMonth = new Date();
summaryMonth.setDate(1);
summaryMonth.setHours(0, 0, 0, 0);

/* ============================================================
   2. DOM REFERENCES
   ============================================================ */

const form              = document.getElementById('transactionForm');
const itemNameInput     = document.getElementById('itemName');
const amountInput       = document.getElementById('amount');
const categorySelect    = document.getElementById('category');
const itemNameError     = document.getElementById('itemNameError');
const amountError       = document.getElementById('amountError');
const categoryError     = document.getElementById('categoryError');

const totalBalanceEl    = document.getElementById('totalBalance');
const transactionList   = document.getElementById('transactionList');
const emptyStateEl      = document.getElementById('emptyState');
const sortSelect        = document.getElementById('sortSelect');

const chartCanvas       = document.getElementById('spendingChart');
const chartEmptyEl      = document.getElementById('chartEmpty');

const prevMonthBtn      = document.getElementById('prevMonth');
const nextMonthBtn      = document.getElementById('nextMonth');
const currentMonthLabel = document.getElementById('currentMonthLabel');
const summaryContent    = document.getElementById('summaryContent');

const themeToggleBtn    = document.getElementById('themeToggle');
const themeIconEl       = document.getElementById('themeIcon');

/* ============================================================
   3. LOCAL STORAGE HELPERS
   ============================================================ */

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

/* ============================================================
   4. THEME TOGGLE
   ============================================================ */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeIconEl.textContent = theme === 'dark' ? '☀️' : '🌙';
  // If chart exists, re-render to update legend colors
  if (spendingChart) renderChart();
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  saveTheme(next);
}

themeToggleBtn.addEventListener('click', toggleTheme);

/* ============================================================
   5. UNIQUE ID HELPER
   ============================================================ */

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ============================================================
   6. FORM VALIDATION
   ============================================================ */

function clearErrors() {
  [itemNameInput, amountInput, categorySelect].forEach(el => el.classList.remove('invalid'));
  [itemNameError, amountError, categoryError].forEach(el => { el.textContent = ''; });
}

function validateForm() {
  clearErrors();
  let valid = true;

  const name = itemNameInput.value.trim();
  if (!name) {
    itemNameError.textContent = 'Item name is required.';
    itemNameInput.classList.add('invalid');
    valid = false;
  }

  const amountVal = parseFloat(amountInput.value);
  if (!amountInput.value.trim() || isNaN(amountVal) || amountVal <= 0) {
    amountError.textContent = 'Enter a valid amount greater than 0.';
    amountInput.classList.add('invalid');
    valid = false;
  }

  const cat = categorySelect.value;
  if (!cat) {
    categoryError.textContent = 'Please select a category.';
    categorySelect.classList.add('invalid');
    valid = false;
  }

  return valid;
}

/* ============================================================
   7. ADD TRANSACTION
   ============================================================ */

form.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!validateForm()) return;

  const transaction = {
    id:       generateId(),
    name:     itemNameInput.value.trim(),
    amount:   parseFloat(parseFloat(amountInput.value).toFixed(2)),
    category: categorySelect.value,
    date:     new Date().toISOString(),
  };

  transactions.unshift(transaction); // newest first in storage
  saveTransactions();
  renderAll();

  // Reset form
  form.reset();
  clearErrors();
});

/* ============================================================
   8. DELETE TRANSACTION
   ============================================================ */

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  renderAll();
}

/* ============================================================
   9. SORTING
   ============================================================ */

function getSortedTransactions() {
  const sorted = [...transactions];
  const mode = sortSelect.value;

  switch (mode) {
    case 'amount-asc':
      sorted.sort((a, b) => a.amount - b.amount);
      break;
    case 'amount-desc':
      sorted.sort((a, b) => b.amount - a.amount);
      break;
    case 'category-az':
      sorted.sort((a, b) => a.category.localeCompare(b.category));
      break;
    case 'category-za':
      sorted.sort((a, b) => b.category.localeCompare(a.category));
      break;
    default:
      // keep insertion order (newest first from unshift)
      break;
  }
  return sorted;
}

sortSelect.addEventListener('change', renderTransactionList);

/* ============================================================
   10. FORMAT CURRENCY
   ============================================================ */

function formatCurrency(value) {
  return '$' + value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/* ============================================================
   11. RENDER TRANSACTION LIST
   ============================================================ */

function renderTransactionList() {
  const sorted = getSortedTransactions();
  transactionList.innerHTML = '';

  if (sorted.length === 0) {
    transactionList.appendChild(emptyStateEl);
    return;
  }

  sorted.forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.dataset.id = t.id;

    li.innerHTML = `
      <div class="transaction-info">
        <span class="transaction-name">${escapeHtml(t.name)}</span>
        <span class="transaction-amount">${formatCurrency(t.amount)}</span>
        <span class="transaction-category" data-cat="${escapeHtml(t.category)}">${escapeHtml(t.category)}</span>
      </div>
      <button class="btn-danger" data-id="${escapeHtml(t.id)}" aria-label="Delete ${escapeHtml(t.name)}">Delete</button>
    `;

    li.querySelector('.btn-danger').addEventListener('click', function () {
      deleteTransaction(this.dataset.id);
    });

    transactionList.appendChild(li);
  });
}

/* ============================================================
   12. RENDER TOTAL BALANCE
   ============================================================ */

function renderTotalBalance() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  totalBalanceEl.textContent = formatCurrency(total);
}

/* ============================================================
   13. RENDER PIE CHART
   ============================================================ */

function getCategoryTotals(txList) {
  const totals = {};
  txList.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });
  return totals;
}

function renderChart() {
  const totals = getCategoryTotals(transactions);
  const labels = Object.keys(totals);
  const data   = Object.values(totals);
  const colors = labels.map(l => CATEGORY_COLORS[l] || DEFAULT_COLOR);

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const legendColor = isDark ? '#a8b2d8' : '#555770';

  if (labels.length === 0) {
    chartEmptyEl.style.display = 'block';
    if (spendingChart) {
      spendingChart.destroy();
      spendingChart = null;
    }
    return;
  }

  chartEmptyEl.style.display = 'none';

  const chartData = {
    labels,
    datasets: [{
      data,
      backgroundColor:      colors,
      borderColor:          isDark ? '#1a1a2e' : '#ffffff',
      borderWidth:          3,
      hoverOffset:          8,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color:     legendColor,
          font:      { size: 12, weight: '600' },
          padding:   16,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const pct   = ((context.parsed / total) * 100).toFixed(1);
            return ` ${context.label}: ${formatCurrency(context.parsed)} (${pct}%)`;
          },
        },
      },
    },
  };

  if (spendingChart) {
    spendingChart.data    = chartData;
    spendingChart.options = chartOptions;
    spendingChart.update();
  } else {
    spendingChart = new Chart(chartCanvas, {
      type: 'pie',
      data: chartData,
      options: chartOptions,
    });
  }
}

/* ============================================================
   14. RENDER MONTHLY SUMMARY
   ============================================================ */

function getMonthKey(date) {
  // Returns "YYYY-MM"
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function renderMonthlySummary() {
  const year  = summaryMonth.getFullYear();
  const month = summaryMonth.getMonth(); // 0-indexed
  const key   = getMonthKey(summaryMonth);

  const monthNames = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December',
  ];
  currentMonthLabel.textContent = `${monthNames[month]} ${year}`;

  const monthTx = transactions.filter(t => getMonthKey(t.date) === key);

  summaryContent.innerHTML = '';

  if (monthTx.length === 0) {
    summaryContent.innerHTML = '<p class="empty-state">No transactions for this month.</p>';
    return;
  }

  const totals = getCategoryTotals(monthTx);
  const grand  = monthTx.reduce((sum, t) => sum + t.amount, 0);

  Object.entries(totals).forEach(([cat, amt]) => {
    const row = document.createElement('div');
    row.className = 'summary-row';
    row.innerHTML = `
      <span class="summary-row-category">${escapeHtml(cat)}</span>
      <span class="summary-row-amount">${formatCurrency(amt)}</span>
    `;
    summaryContent.appendChild(row);
  });

  const totalRow = document.createElement('div');
  totalRow.className = 'summary-total-row';
  totalRow.innerHTML = `
    <span>Total Spending</span>
    <span class="summary-total-amount">${formatCurrency(grand)}</span>
  `;
  summaryContent.appendChild(totalRow);
}

prevMonthBtn.addEventListener('click', function () {
  summaryMonth.setMonth(summaryMonth.getMonth() - 1);
  renderMonthlySummary();
});

nextMonthBtn.addEventListener('click', function () {
  summaryMonth.setMonth(summaryMonth.getMonth() + 1);
  renderMonthlySummary();
});

/* ============================================================
   15. RENDER ALL
   ============================================================ */

function renderAll() {
  renderTotalBalance();
  renderTransactionList();
  renderChart();
  renderMonthlySummary();
}

/* ============================================================
   16. SECURITY HELPER — escape HTML
   ============================================================ */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ============================================================
   17. INIT
   ============================================================ */

function init() {
  // Load persisted theme
  applyTheme(loadTheme());

  // Load persisted transactions
  transactions = loadTransactions();

  // Set summary month to current month
  summaryMonth = new Date();
  summaryMonth.setDate(1);
  summaryMonth.setHours(0, 0, 0, 0);

  // Initial render
  renderAll();
}

init();
