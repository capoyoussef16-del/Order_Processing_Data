// Start the server first, then from server/: node --test tests/reports.test.js
require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');

const BASE = `http://localhost:${process.env.PORT || 5000}/api/reports`;
const token = (role) => jwt.sign({ userId: 1, role }, process.env.JWT_SECRET, { expiresIn: '5m' });
const get = (path, role) =>
  fetch(BASE + path, { headers: role ? { Authorization: `Bearer ${token(role)}` } : {} });

const cases = [
  ['/top-customers', undefined, 401],
  ['/top-customers', 'customer', 403],
  ['/sales', 'admin', 400],
  ['/sales?from=2026-02-30&to=2026-03-01', 'admin', 400],
  ['/sales?from=2026-12-31&to=2026-01-01', 'admin', 400],
  ['/sales?from=2026-01-01&to=2026-12-31', 'admin', 200],
  ['/top-customers', 'admin', 200],
  ['/top-books', 'admin', 400],
  ['/top-books?category=Science', 'admin', 200],
  ['/replenishments?isbn=0000000000000', 'admin', 404],
  ['/pending-publisher-orders', 'admin', 200],
];

for (const [path, role, status] of cases) {
  test(`${role || 'no token'} ${path} -> ${status}`, async () => {
    assert.strictEqual((await get(path, role)).status, status);
  });
}
