export function createInitialState() {
  return { wallets: [], expenses: [] };
}

function cleanText(value, label) {
  const text = String(value ?? '').trim();
  if (!text) {
    throw new Error(`${label} is required.`);
  }
  return text;
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function money(value, label, allowZero = false) {
  const amount = Number(value);
  const invalid = !Number.isFinite(amount) || (allowZero ? amount < 0 : amount <= 0);
  if (invalid) {
    throw new Error(allowZero ? `${label} must be zero or greater.` : `${label} must be greater than zero.`);
  }
  return roundMoney(amount);
}

export function addWallet(state, { id, name, initialBalance = 0 } = {}) {
  const walletId = cleanText(id, 'Wallet ID');
  if (state.wallets.some((wallet) => wallet.id === walletId)) {
    throw new Error('Wallet ID must be unique.');
  }
  const wallet = {
    id: walletId,
    name: cleanText(name, 'Wallet name'),
    initialBalance: money(initialBalance, 'Initial balance', true),
  };
  return { ...state, wallets: [...state.wallets, wallet] };
}

export function addExpense(state, { id, walletId, amount, tag, note = '' } = {}) {
  const expenseId = cleanText(id, 'Expense ID');
  if (state.expenses.some((expense) => expense.id === expenseId)) {
    throw new Error('Expense ID must be unique.');
  }
  const selectedWalletId = cleanText(walletId, 'Wallet');
  if (!state.wallets.some((wallet) => wallet.id === selectedWalletId)) {
    throw new Error('Choose a valid wallet.');
  }
  const expenseAmount = money(amount, 'Expense amount');
  if (expenseAmount > getWalletBalance(state, selectedWalletId)) {
    throw new Error('Expense amount exceeds the wallet balance.');
  }
  const expense = {
    id: expenseId,
    walletId: selectedWalletId,
    amount: expenseAmount,
    tag: cleanText(tag, 'Tag'),
    note: String(note ?? '').trim(),
  };
  return { ...state, expenses: [...state.expenses, expense] };
}

export function getWalletBalance(state, walletId) {
  const wallet = state.wallets.find((item) => item.id === walletId);
  if (!wallet) {
    throw new Error('Choose a valid wallet.');
  }
  const spent = state.expenses
    .filter((expense) => expense.walletId === walletId)
    .reduce((total, expense) => total + expense.amount, 0);
  return roundMoney(wallet.initialBalance - spent);
}
