'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function ledgerDb() {
  return {
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    settlements: [],
    nextSettlementId: 1
  };
}

test('CURRENT BEHAVIOUR: orders.list sorts mixed DD/MM/YYYY dates newest first', function () {
  assert.deepEqual(orders.list(orderDb()).map(function (o) { return o.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: orders.list applies YYYY-MM-DD from/to filters chronologically', function () {
  const db = orderDb();
  assert.deepEqual(orders.list(db, { from: '2022-01-01' }).map(function (o) { return o.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
  assert.deepEqual(orders.list(db, { to: '2022-02-01' }).map(function (o) { return o.date; }), [
    '30/01/2022', '28/12/2021'
  ]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-02-01' }).map(function (o) { return o.date; }), [
    '30/01/2022'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey reformats picker dates without validating them', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey('2022-99-44'), '44/99/2022');
  assert.equal(dates.normalizeDateKey(''), '');
  assert.equal(dates.normalizeDateKey(null), '');
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement adds numeric payments and recalculates balance', function () {
  const db = ledgerDb();
  const result = ledger.recordSettlement(db, 7, 500, 'cash', 'payment');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement treats string payments as numbers', function () {
  const db = ledgerDb();
  const result = ledger.recordSettlement(db, 7, '500', 'cash', 'payment');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement rejects zero, negative and non-numeric amounts', function () {
  for (const amount of [0, -500, 'not-a-number']) {
    const db = ledgerDb();
    const result = ledger.recordSettlement(db, 7, amount, 'cash', 'payment');
    assert.equal(result.ok, false);
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.settlements.length, 0);
  }
});

test('orders and settlements use chronological dates and numeric settlement amounts', function () {
  const db = orderDb();
  assert.deepEqual(orders.list(db).map(function (o) { return o.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-02-01' }).map(function (o) { return o.date; }), [
    '30/01/2022'
  ]);

  const customerDb = ledgerDb();
  const settled = ledger.recordSettlement(customerDb, 7, '500', 'cash', 'payment');
  assert.equal(settled.ok, true);
  assert.equal(settled.customer.totalSettled, 1700);
  assert.equal(settled.customer.balance, 732.01);
  for (const amount of [0, -500, 'not-a-number']) {
    assert.equal(ledger.recordSettlement(customerDb, 7, amount, 'cash', 'payment').ok, false);
  }
});
