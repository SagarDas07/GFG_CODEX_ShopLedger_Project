'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('inventory.check accepts buying exactly the sellable quantity', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects quantity 2 against stock 1 but accepts zero quantity', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Widget is out of stock (1 sellable available)'
  });
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('inventory.check accepts the quantity left after reservations', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('cancelling a pending order restores its stock without changing reservations', function () {
  var product = { id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 5, stock: 5, reserved: 2 };
  var item = { id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 1 };
  var db = {
    products: [product],
    orders: [],
    nextOrderId: 1001,
    customers: [],
    settlements: [],
    auditLog: []
  };
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, [item]);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var order = orders.add(db, {
    customer: 'Walk-in',
    paymentMode: 'cash',
    status: 'pending',
    items: [item],
    subtotal: 5,
    discount: 0,
    tax: 0,
    total: 5
  });

  assert.deepEqual(orders.cancel(db, order.id, 'test cancellation'), { ok: true, order: order });
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 5, reserved: 2 },
    afterReserve: { stock: 4, reserved: 2 },
    afterCancel: { stock: 5, reserved: 2 }
  });
});

test('inventory permits exactly remaining sellable stock and cancellation restores it once', function () {
  var product = { id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 5, stock: 1, reserved: 0 };
  var item = { id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 1 };
  var db = {
    products: [product],
    orders: [],
    nextOrderId: 1001,
    customers: [],
    settlements: [],
    auditLog: []
  };

  assert.deepEqual(inventory.check(db.products, [item]), { ok: true });
  assert.equal(inventory.check(db.products, [{ id: 1, qty: 2 }]).ok, false);

  inventory.reserve(db.products, [item]);
  var order = orders.add(db, {
    customer: 'Walk-in',
    paymentMode: 'cash',
    status: 'pending',
    items: [item],
    subtotal: 5,
    discount: 0,
    tax: 0,
    total: 5
  });
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 0, reserved: 0 });

  assert.equal(orders.cancel(db, order.id, 'test cancellation').ok, true);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 1, reserved: 0 });
  assert.equal(orders.cancel(db, order.id, 'repeat cancellation').ok, false);
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, { stock: 1, reserved: 0 });
});
