import test from 'node:test';
import assert from 'node:assert/strict';
import { addExpense, addWallet, createInitialState, getWalletBalance } from '../www/src/budget.js';

test('adds a wallet with an initial balance', () => {
  const state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  assert.equal(state.wallets.length, 1);
  assert.equal(state.wallets[0].name, 'Cash');
  assert.equal(getWalletBalance(state, 'wallet-1'), 100);
});

test('adds a tagged expense and deducts it from the wallet', () => {
  let state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  state = addExpense(state, { id: 'expense-1', walletId: 'wallet-1', amount: 25.5, tag: 'Food', note: 'Lunch' });
  assert.equal(state.expenses[0].tag, 'Food');
  assert.equal(state.expenses[0].note, 'Lunch');
  assert.equal(getWalletBalance(state, 'wallet-1'), 74.5);
});

test('keeps balances separate between wallets', () => {
  let state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  state = addWallet(state, { id: 'wallet-2', name: 'Bank', initialBalance: 50 });
  state = addExpense(state, { id: 'expense-1', walletId: 'wallet-1', amount: 30, tag: 'Transport' });
  assert.equal(getWalletBalance(state, 'wallet-1'), 70);
  assert.equal(getWalletBalance(state, 'wallet-2'), 50);
});

test('rounds amounts to two decimal places', () => {
  let state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  state = addExpense(state, { id: 'expense-1', walletId: 'wallet-1', amount: 10.555, tag: 'Food' });
  assert.equal(state.expenses[0].amount, 10.56);
  assert.equal(getWalletBalance(state, 'wallet-1'), 89.44);
});

test('does not mutate the previous state', () => {
  const initial = createInitialState();
  const withWallet = addWallet(initial, { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  assert.equal(initial.wallets.length, 0);
  assert.equal(withWallet.wallets.length, 1);
});

test('requires a wallet name', () => {
  assert.throws(
    () => addWallet(createInitialState(), { id: 'wallet-1', name: ' ', initialBalance: 0 }),
    /Wallet name is required/,
  );
});

test('rejects a negative initial balance', () => {
  assert.throws(
    () => addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: -1 }),
    /Initial balance must be zero or greater/,
  );
});

test('requires a positive expense amount', () => {
  const state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  assert.throws(
    () => addExpense(state, { id: 'expense-1', walletId: 'wallet-1', amount: 0, tag: 'Food' }),
    /Expense amount must be greater than zero/,
  );
});

test('requires an expense tag', () => {
  const state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 100 });
  assert.throws(
    () => addExpense(state, { id: 'expense-1', walletId: 'wallet-1', amount: 10, tag: ' ' }),
    /Tag is required/,
  );
});

test('rejects an unknown wallet', () => {
  const state = createInitialState();
  assert.throws(
    () => addExpense(state, { id: 'expense-1', walletId: 'missing', amount: 10, tag: 'Food' }),
    /Choose a valid wallet/,
  );
});

test('rejects an expense over the wallet balance', () => {
  const state = addWallet(createInitialState(), { id: 'wallet-1', name: 'Cash', initialBalance: 10 });
  assert.throws(
    () => addExpense(state, { id: 'expense-1', walletId: 'wallet-1', amount: 11, tag: 'Food' }),
    /Expense amount exceeds the wallet balance/,
  );
});
