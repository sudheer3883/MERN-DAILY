/**
 * Day 12: Closures and Hoisting
 * Test Suite: solution.test.js
 * 
 * Verifies private balance encapsulation, debounce timing, throttle frequency limits,
 * function currying, and hoisting/TDZ behavior.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBankAccount,
  debounce,
  throttle,
  curry,
  testHoistingAndTDZ
} from './closuresLab.js';

test('createBankAccount - encapsulates balance and provides secure transaction methods', () => {
  const account = createBankAccount(100);

  // Private balance cannot be accessed directly on the returned object
  assert.equal(account.balance, undefined);
  assert.equal(account.getBalance(), 100);

  // Deposit
  const newBalAfterDeposit = account.deposit(50);
  assert.equal(newBalAfterDeposit, 150);
  assert.equal(account.getBalance(), 150);

  // Withdraw
  const newBalAfterWithdraw = account.withdraw(30);
  assert.equal(newBalAfterWithdraw, 120);
  assert.equal(account.getBalance(), 120);

  // Insufficient funds handling
  assert.throws(() => {
    account.withdraw(500);
  }, /Insufficient funds/);

  // Invalid amounts handling
  assert.throws(() => {
    account.deposit(-20);
  }, /positive number/);

  // Transaction history immutability
  const history = account.getTransactionHistory();
  assert.equal(history.length, 3); // INIT, DEPOSIT, WITHDRAW
  assert.equal(history[1].type, 'DEPOSIT');
  assert.equal(history[1].amount, 50);

  // Attempt to mutate returned history array should not affect internal state
  history.push({ type: 'HACK', amount: 9999, balance: 9999 });
  assert.equal(account.getTransactionHistory().length, 3);
});

test('debounce - coalesces rapid calls and fires after delay', async () => {
  let callCount = 0;
  const debounced = debounce((val) => {
    callCount++;
  }, 40);

  debounced('a');
  debounced('b');
  debounced('c');

  assert.equal(callCount, 0, 'Should not execute immediately');

  await new Promise(resolve => setTimeout(resolve, 80));
  assert.equal(callCount, 1, 'Should execute exactly once after debounce delay');
});

test('debounce.cancel - cancels pending debounced execution', async () => {
  let callCount = 0;
  const debounced = debounce(() => {
    callCount++;
  }, 30);

  debounced();
  debounced.cancel();

  await new Promise(resolve => setTimeout(resolve, 60));
  assert.equal(callCount, 0, 'Should not execute after being cancelled');
});

test('throttle - limits execution rate to at most once per limit interval', async () => {
  let callCount = 0;
  const throttled = throttle(() => {
    callCount++;
  }, 50, { leading: true, trailing: true });

  // Rapid calls
  throttled(); // Fires leading immediately
  throttled();
  throttled();

  assert.equal(callCount, 1, 'Leading call fires immediately');

  await new Promise(resolve => setTimeout(resolve, 80));
  // Trailing or subsequent call should have fired
  assert.ok(callCount >= 1 && callCount <= 2, `Call count should be 1 or 2, got ${callCount}`);

  throttled.cancel();
});

test('curry - curries a multi-argument function into unary functions', () => {
  const addThree = (a, b, c) => a + b + c;
  const curriedAdd = curry(addThree);

  assert.equal(curriedAdd(1)(2)(3), 6);
  assert.equal(curriedAdd(1, 2)(3), 6);
  assert.equal(curriedAdd(1, 2, 3), 6);
});

test('testHoistingAndTDZ - validates hoisting and temporal dead zone behaviors', () => {
  const result = testHoistingAndTDZ();

  assert.equal(result.funcDeclResult, 'hoisted-function-success');
  assert.equal(result.varHoistingStateBeforeAssignment, 'undefined');
  assert.equal(result.varHoistingStateAfterAssignment, 'var-value');
  assert.equal(result.tdzDetected, true, 'Accessing let variable before declaration must trigger ReferenceError');
  assert.match(result.tdzErrorMessage, /Cannot access|is not initialized|ReferenceError/i);
  assert.equal(result.tdzVariableAfter, 'now-initialized');
});
