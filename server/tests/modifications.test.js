// Run from server/, with the API already running:  node --test tests/modifications.test.js
// It adds test rows to your database, so re-run schema.txt and seed.txt afterwards.
require('dotenv').config({ quiet: true });
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const db = require('../src/config/db');

const API = `http://localhost:${process.env.PORT || 5000}/api`;
const admin = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET);
const run = String(Date.now());
const user = { username: `t${run}`, firstName: 'Test', lastName: 'User', phone: '0100', address: 'Alex', email: `t${run}@test.com`, password: 'password123' };
const book = { isbn: run.slice(-13), title: `Test ${run}`, category: 'Art', publicationYear: 2000,
  price: 10, stock: 9, threshold: 5 };
let customer, bookId, authorName, publisherName, orderId;

async function call(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + path, { method, headers, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
const reorders = async () =>
  (await db.query('SELECT * FROM PublisherOrders WHERE book_id = ?', [bookId]))[0];
const setStock = (stock) => call('PUT', `/books/${bookId}`, { ...book, stock }, admin);

before(async () => {
  const [[a]] = await db.query('SELECT author_id, name FROM Authors LIMIT 1');
  const [[p]] = await db.query('SELECT publisher_id, name FROM Publishers LIMIT 1');
  Object.assign(book, { authorIds: [a.author_id], publisherId: p.publisher_id });
  authorName = a.name; publisherName = p.name;
});
after(() => db.end());

test('empty bodies give 400', async () => {
  assert.equal((await call('POST', '/auth/register')).status, 400);
  assert.equal((await call('POST', '/auth/login')).status, 400);
});
test('bad email is rejected', async () => {
  assert.equal((await call('POST', '/auth/register', { ...user, email: 'bad' })).status, 400);
});
test('register and login', async () => {
  assert.equal((await call('POST', '/auth/register', user)).status, 201);
  const res = await call('POST', '/auth/login', user);
  assert.equal(res.status, 200);
  customer = res.data.user.token;
});
test('admin routes reject anonymous users and customers', async () => {
  assert.equal((await call('POST', '/books', book)).status, 401);
  assert.equal((await call('POST', '/books', book, customer)).status, 403);
  assert.equal((await call('DELETE', '/authors/999999')).status, 401);
  assert.equal((await call('DELETE', '/publishers/999999')).status, 401);
  assert.equal((await call('GET', '/publisher-orders')).status, 401);
});
test('threshold is required and saved', async () => {
  assert.equal((await call('POST', '/books', { ...book, threshold: undefined }, admin)).status, 400);
  const res = await call('POST', '/books', book, admin);
  assert.equal(res.status, 201);
  bookId = res.data.bookId;
  assert.equal(res.data.threshold, 5);
});
test('search by ISBN, title, category, author, publisher', async () => {
  const queries = [{ search: book.isbn }, { search: book.title }, { category: 'Art' },
    { author: authorName }, { publisher: publisherName }];
  for (const q of queries) {
    const { data } = await call('GET', `/books?${new URLSearchParams(q)}`);
    const found = data.items.find((b) => b.bookId === bookId);
    assert.ok(found, `not found with ${JSON.stringify(q)}`);
    assert.equal(found.threshold, 5, 'list should include threshold');
  }
});
test('reorder only when stock drops below the minimum', async () => {
  await setStock(5);
  assert.equal((await reorders()).length, 0, 'at the minimum: no order');
  await setStock(4);
  const orders = await reorders();
  assert.equal(orders.length, 1);
  assert.equal(orders[0].quantity, 10);
  orderId = orders[0].order_id;
});
test('receiving an order adds stock once', async () => {
  const path = `/publisher-orders/${orderId}/receive`;
  assert.equal((await call('POST', path, undefined, admin)).status, 200);
  assert.equal((await call('POST', path, undefined, admin)).status, 409);
  assert.equal((await call('GET', `/books/${bookId}`)).data.stock, 14);
});
test('database blocks negative stock', async () => {
  await assert.rejects(db.query('UPDATE Books SET stock_quantity = -1 WHERE book_id = ?', [bookId]));
});
test('cart rejects invalid quantities', async () => {
  for (const quantity of [0, -1, 1.5, '2']) {
    const res = await call('POST', '/cart/items', { bookId, quantity }, customer);
    assert.equal(res.status, 400, `quantity ${JSON.stringify(quantity)}`);
  }
});
test('card details are validated', async () => {
  const bad = [
    {},
    { cardNumber: '4242424242424241', expiry: '12/30' },
    { cardNumber: 'abcd', expiry: '12/30' },
    { cardNumber: '4242424242424242', expiry: '13/30' },
    { cardNumber: '4242424242424242', expiry: '01/20' },
  ];
  for (const card of bad) {
    const res = await call('POST', '/orders/checkout', { paymentMethod: 'card', ...card }, customer);
    assert.equal(res.status, 400, JSON.stringify(card));
    assert.match(res.data.error, /card|expiry/i);
  }
});
test('checkout: empty body, card paid, stock deducted, ISBN shown', async () => {
  assert.equal((await call('POST', '/orders/checkout', undefined, customer)).status, 400);
  await call('POST', '/cart/items', { bookId, quantity: 2 }, customer);
  const res = await call('POST', '/orders/checkout', { paymentMethod: 'card', cardNumber: '4242 4242 4242 4242', expiry: '12/30' }, customer);
  assert.equal(res.status, 201);
  const { data } = await call('GET', `/orders/${res.data.orderId}`, undefined, customer);
  assert.equal(data.payment_status, 'paid');
  assert.equal(data.items[0].isbn, book.isbn);
  assert.equal((await call('GET', `/books/${bookId}`)).data.stock, 12);
});
