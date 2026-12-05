'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const config = require('../config');
const app = require('../server');

test('admin export requires a configured key and rejects mismatches', async function (t) {
  const originalKey = config.adminKey;
  config.adminKey = undefined;

  const server = app.listen(0);
  t.after(async function () {
    config.adminKey = originalKey;
    await new Promise(function (resolve) {
      server.close(resolve);
    });
  });

  const address = server.address();
  const baseUrl = 'http://127.0.0.1:' + address.port + '/api/admin/export';

  assert.equal((await fetch(baseUrl)).status, 403);

  config.adminKey = 'test-secret';
  assert.equal((await fetch(baseUrl + '?key=wrong')).status, 403);
  assert.equal((await fetch(baseUrl + '?key=test-secret')).status, 200);
});
