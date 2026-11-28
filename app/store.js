// State, penyimpanan lokal, dan turunan angka. Satu-satunya sumber kebenaran adalah objek state di memori;
// setiap perubahan ditulis ke localStorage sehingga tetap ada saat halaman dibuka lagi.
import { makeSeedState } from './data.js';
import { monthKey, addMonths, todayISO, parseAmount } from './format.js';

const STORAGE_KEY = 'rumah-arus:state:v1';

let state = loadState();
let selectedMonth = monthKey(todayISO());

export function getState() { return state; }
export function getMonth() { return selectedMonth; }
export function setMonth(key) { selectedMonth = key; }

function validState(value) {
  return !!value && Array.isArray(value.transactions) && value.transactions.every((t) =>
    t && typeof t.id === 'string' && typeof t.date === 'string' && typeof t.category === 'string' && Number.isFinite(Number(t.amount))) &&
    !!value.budgets && typeof value.budgets === 'object';
}

function hydrate(value) {
  const seed = makeSeedState();
  return {
    version: 1,
    familyName: typeof value.familyName === 'string' && value.familyName.trim() ? value.familyName : seed.familyName,
    city: typeof value.city === 'string' && value.city.trim() ? value.city : seed.city,
    reserveTarget: Math.max(0, Number(value.reserveTarget) || 0),
    budgets: { ...value.budgets },
    transactions: value.transactions.map((t) => ({
      id: t.id,
      date: String(t.date).slice(0, 10),
      category: t.category,
      amount: Math.max(0, Math.round(Number(t.amount) || 0)),
      note: String(t.note ?? ''),
    })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (validState(parsed)) return hydrate(parsed);
    }
  } catch (_) { /* penyimpanan bisa diblokir; aplikasi tetap berjalan */ }
  return makeSeedState();
}

export function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* abaikan */ }
}

export function replaceState(next, { save = true } = {}) {
  if (!validState(next)) throw new Error('Berkas bukan data Rumah Arus yang valid.');
  state = hydrate(next);
  if (save) persist();
  return state;
}

export function resetToSeed() {
  state = makeSeedState();
  selectedMonth = monthKey(todayISO());
  persist();
  return state;
}

export function nextTransactionId() {
  return 'tx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

export function upsertTransaction(input) {
  const tx = {
    id: input.id || nextTransactionId(),
    date: input.date,
    category: input.category,
    amount: Math.max(0, Math.round(Number(input.amount) || 0)),
    note: String(input.note || '').trim(),
  };
  const at = state.transactions.findIndex((t) => t.id === tx.id);
  if (at === -1) state.transactions.push(tx);
  else state.transactions[at] = tx;
  persist();
  return tx;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist();
  return state.transactions.length !== before;
}

export function getTransaction(id) {
  return state.transactions.find((t) => t.id === id) || null;
}

export function monthTransactions(key = selectedMonth) {
  return state.transactions
    .filter((t) => monthKey(t.date) === key)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function totalsFor(key = selectedMonth) {
  const rows = monthTransactions(key);
  let income = 0, expense = 0;
  for (const t of rows) {
    if (t.category === 'gaji' || t.category === 'sampingan') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, net: income - expense, count: rows.length };
}

export function categoryTotals(key = selectedMonth) {
  const sums = new Map();
  for (const t of monthTransactions(key)) {
    sums.set(t.category, (sums.get(t.category) || 0) + t.amount);
  }
  return sums;
}

export function trend(endKey = selectedMonth, count = 6) {
  const keys = [];
  for (let i = count - 1; i >= 0; i--) keys.push(addMonths(endKey, -i));
  const income = [], expense = [];
  for (const key of keys) {
    const t = totalsFor(key);
    income.push(t.income);
    expense.push(t.expense);
  }
  return { keys, income, expense };
}

export function exportFilename() {
  return `rumah-arus-${selectedMonth}.json`;
}

export function stateToJSON() {
  return JSON.stringify({ ...state, exportedAt: undefined }, null, 2);
}

export function importAmount(value) {
  return parseAmount(value);
}
