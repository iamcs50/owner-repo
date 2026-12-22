import { addExpense, addWallet, createInitialState, getWalletBalance } from './budget.js';

const STORAGE_KEY = 'simple-budget-v1';
const moneyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
let state = loadState();

const walletForm = document.getElementById('wallet-form');
const expenseForm = document.getElementById('expense-form');
const walletSelect = document.getElementById('expense-wallet');
const expenseSubmit = document.getElementById('expense-submit');
const walletsList = document.getElementById('wallets-list');
const expensesList = document.getElementById('expenses-list');
const message = document.getElementById('message');

function byId(id) {
  return document.getElementById(id);
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.wallets) && Array.isArray(saved.expenses)) {
      return saved;
    }
  } catch {
    return createInitialState();
  }
  return createInitialState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function formatMoney(value) {
  return moneyFormatter.format(value);
}

function walletName(walletId) {
  return state.wallets.find((wallet) => wallet.id === walletId)?.name ?? 'Unknown wallet';
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

function renderWallets() {
  walletsList.replaceChildren();
  if (state.wallets.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No wallets yet. Add your first wallet above.';
    walletsList.append(empty);
    return;
  }
  for (const wallet of state.wallets) {
    const card = document.createElement('article');
    card.className = 'wallet-card';
    const title = document.createElement('h3');
    title.textContent = wallet.name;
    const balance = document.createElement('p');
    balance.className = 'balance';
    balance.textContent = formatMoney(getWalletBalance(state, wallet.id));
    const initial = document.createElement('small');
    initial.textContent = `Started with ${formatMoney(wallet.initialBalance)}`;
    card.append(title, balance, initial);
    walletsList.append(card);
  }
}

function renderWalletOptions() {
  const selected = walletSelect.value;
  walletSelect.replaceChildren();
  if (state.wallets.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Add a wallet first';
    walletSelect.append(option);
    walletSelect.disabled = true;
    expenseSubmit.disabled = true;
    return;
  }
  walletSelect.disabled = false;
  expenseSubmit.disabled = false;
  for (const wallet of state.wallets) {
    const option = document.createElement('option');
    option.value = wallet.id;
    option.textContent = `${wallet.name} (${formatMoney(getWalletBalance(state, wallet.id))})`;
    walletSelect.append(option);
  }
  if (state.wallets.some((wallet) => wallet.id === selected)) {
    walletSelect.value = selected;
  }
}

function renderExpenses() {
  expensesList.replaceChildren();
  if (state.expenses.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No expenses yet.';
    expensesList.append(empty);
    return;
  }
  for (const expense of [...state.expenses].reverse()) {
    const item = document.createElement('li');
    item.className = 'expense-item';
    const main = document.createElement('div');
    const amount = document.createElement('strong');
    amount.textContent = formatMoney(expense.amount);
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = expense.tag;
    const meta = document.createElement('small');
    meta.textContent = `${walletName(expense.walletId)}${expense.note ? ` — ${expense.note}` : ''}`;
    main.append(amount, tag);
    item.append(main, meta);
    expensesList.append(item);
  }
}

function render() {
  renderWallets();
  renderWalletOptions();
  renderExpenses();
}

walletForm.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    state = addWallet(state, {
      id: makeId(),
      name: byId('wallet-name').value,
      initialBalance: byId('wallet-initial-balance').value,
    });
    saveState();
    walletForm.reset();
    byId('wallet-initial-balance').value = '0';
    render();
    showMessage('Wallet added.');
  } catch (error) {
    showMessage(error.message, true);
  }
});

expenseForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const selectedWallet = walletSelect.value;
  try {
    state = addExpense(state, {
      id: makeId(),
      walletId: selectedWallet,
      amount: byId('expense-amount').value,
      tag: byId('expense-tag').value,
      note: byId('expense-note').value,
    });
    saveState();
    byId('expense-amount').value = '';
    byId('expense-tag').value = '';
    byId('expense-note').value = '';
    render();
    walletSelect.value = selectedWallet;
    showMessage('Expense added.');
  } catch (error) {
    showMessage(error.message, true);
  }
});

render();
