'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = {
  1001: {
    coupon: '',
    items: [
      { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 140, qty: 2 },
      { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', gstRate: 5, price: 165, qty: 2 }
    ],
    expectedInvoice: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9, rates: [18, 5], lineTaxes: [50.4, 16.5] },
    expectedCheckout: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  },
  1002: {
    coupon: 'SAVE10',
    items: [
      { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 640, qty: 1 },
      { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', gstRate: 5, price: 190, qty: 2 }
    ],
    expectedInvoice: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5], lineTaxes: [28.8, 17.1] },
    expectedCheckout: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  1004: {
    coupon: 'SAVE10',
    items: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', gstRate: 5, price: 1120, qty: 2 }
    ],
    expectedInvoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5], lineTaxes: [104.5] },
    expectedCheckout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  1008: {
    coupon: '',
    items: [
      { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 140, qty: 1 },
      { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', gstRate: 18, price: 180, qty: 2 }
    ],
    expectedInvoice: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18, 18], lineTaxes: [25.2, 64.8] },
    expectedCheckout: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
};

function assertInvoiceFigures(orderId) {
  const order = orders[orderId];
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rates: invoiceFigures.rows.map((row) => row.gstPercent),
      lineTaxes: invoiceFigures.rows.map((row) => row.lineTax)
    },
    order.expectedInvoice
  );
  assert.deepEqual(
    {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      total: checkoutFigures.total
    },
    order.expectedCheckout
  );
}

test('order #1001 invoice matches mixed 5%/18% checkout with no coupon', () => {
  assertInvoiceFigures(1001);
});

test('order #1002 invoice uses the pre-tax SAVE10 discount', () => {
  assertInvoiceFigures(1002);
});

test('order #1004 invoice applies the SAVE10 ₹150 cap', () => {
  assertInvoiceFigures(1004);
});

test('order #1008 all-18% no-coupon invoice matches checkout', () => {
  assertInvoiceFigures(1008);
});

test('invoice figures match checkout HSN slabs and capped pre-tax discounts', () => {
  for (const order of Object.values(orders)) {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.equal(invoiceFigures.subtotal, checkoutFigures.subtotal);
    assert.equal(invoiceFigures.discount, checkoutFigures.discount);
    assert.equal(invoiceFigures.tax, checkoutFigures.tax);
    assert.equal(invoiceFigures.cgst, checkoutFigures.cgst);
    assert.equal(invoiceFigures.sgst, checkoutFigures.sgst);
    assert.equal(invoiceFigures.total, checkoutFigures.total);
    assert.deepEqual(invoiceFigures.rows.map((row) => row.gstPercent), checkoutFigures.lines.map((line) => line.gstPercent));
    assert.deepEqual(invoiceFigures.rows.map((row) => row.lineTax), checkoutFigures.lines.map((line) => line.tax));
  }
});
