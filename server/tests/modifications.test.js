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
const user = { username: `t${run}`, firstName: 'Test', lastName: 'User', phone: '01001234567', address: 'Alex', email: `t${run}@test.com`, password: 'password123' };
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
test('bad names, phones and emails are rejected', async () => {
  const bad = [{ firstName: 'J0hn' }, { firstName: 'A' }, { lastName: '---' }, { phone: 'abc' },
    { phone: '123' }, { email: 'a@@b.com' }, { email: 'a..b@x.com' }, { email: 'a@x.1' }];
  for (const change of bad) {
    const res = await call('POST', '/auth/register', { ...user, ...change });
    assert.equal(res.status, 400, JSON.stringify(change));
  }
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
  await call('POST', '/cart/items', { bookId, quantity: 1 }, customer);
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
  await call('POST', '/cart/items', { bookId, quantity: 1 }, customer);   // 1 already in the cart
  const res = await call('POST', '/orders/checkout', { paymentMethod: 'card', cardNumber: '4242 4242 4242 4242', expiry: '12/30' }, customer);
  assert.equal(res.status, 201);
  const { data } = await call('GET', `/orders/${res.data.orderId}`, undefined, customer);
  assert.equal(data.payment_status, 'paid');
  assert.equal(data.items[0].isbn, book.isbn);
  assert.equal((await call('GET', `/books/${bookId}`)).data.stock, 12);
});

test('gift card: must be 12 letters or numbers, then marked paid', async () => {
  await call('POST', '/cart/items', { bookId, quantity: 1 }, customer);
  for (const giftCardCode of [undefined, 'ABC123', 'ABCD1234EFG', 'ABCD1234EFGH5', 'ABCD-234EFGH', 123456789012]) {
    const res = await call('POST', '/orders/checkout', { paymentMethod: 'gift_card', giftCardCode }, customer);
    assert.equal(res.status, 400, JSON.stringify(giftCardCode));
    assert.match(res.data.error, /gift card/i);
  }
  assert.equal((await call('GET', `/books/${bookId}`)).data.stock, 12, 'rejected payment keeps stock');
  const res = await call('POST', '/orders/checkout', { paymentMethod: 'gift_card', giftCardCode: 'ABCD1234EFGH' }, customer);
  assert.equal(res.status, 201);
  const { data } = await call('GET', `/orders/${res.data.orderId}`, undefined, customer);
  assert.equal(data.payment_method, 'gift_card');
  assert.equal(data.payment_status, 'paid');
});

test('publishers cannot share a name, email or phone', async () => {
  const first = { name: `P${run}`, email: `p${run}@test.com`, phone: `+20 ${run.slice(-10)}` };
  assert.equal((await call('POST', '/publishers', first, admin)).status, 201);
  const other = { name: `Q${run}`, email: `q${run}@test.com`, phone: '' };
  for (const [change, field] of [[{ name: first.name }, 'name'], [{ email: first.email }, 'email'],
    [{ phone: first.phone.replace(' ', '-') }, 'phone']]) {
    const res = await call('POST', '/publishers', { ...other, ...change }, admin);
    assert.equal(res.status, 409, field);
    assert.match(res.data.error, new RegExp(field));
  }
  assert.equal((await call('POST', '/publishers', { ...other, phone: 'abc' }, admin)).status, 400);
});

test('blank, over-long and duplicate values are refused clearly', async () => {
  const person = { ...user, username: `z${run}`, email: `z${run}@test.com` };
  for (const change of [{ address: '   ' }, { address: 'a'.repeat(256) }, { password: '        ' }, { password: 12345678 }]) {
    assert.equal((await call('POST', '/auth/register', { ...person, ...change })).status, 400, JSON.stringify(change));
  }
  for (const change of [{ title: 'x'.repeat(201) }, { price: 1e12 }, { stock: 1e10 }]) {
    assert.equal((await call('POST', '/books', { ...book, ...change }, admin)).status, 400, Object.keys(change)[0]);
  }
  for (const name of ['123', 'x'.repeat(151), ' ']) {
    assert.equal((await call('POST', '/authors', { name }, admin)).status, 400, name);
  }
  assert.equal((await call('POST', '/authors', { name: authorName }, admin)).status, 409);
});
test('a book that is only in a cart can be deleted', async () => {
  const spare = await call('POST', '/books', { ...book, isbn: `9${run.slice(-12)}` }, admin);
  assert.equal(spare.status, 201);
  await call('POST', '/cart/items', { bookId: spare.data.bookId, quantity: 1 }, customer);
  assert.equal((await call('DELETE', `/books/${spare.data.bookId}`, undefined, admin)).status, 204);
  assert.equal((await call('DELETE', `/books/${bookId}`, undefined, admin)).status, 409, 'ordered books stay');
});

test('only admins can list or add admins', async () => {
  const added = { username: `a${run}`, email: `a${run}@test.com`, password: 'password123' };
  assert.equal((await call('POST', '/admins', added)).status, 401);
  assert.equal((await call('POST', '/admins', added, customer)).status, 403);
  assert.equal((await call('GET', '/admins', undefined, customer)).status, 403);
  assert.equal((await call('POST', '/admins', { ...added, password: 'short' }, admin)).status, 400);
  assert.equal((await call('POST', '/admins', added, admin)).status, 201);
  assert.equal((await call('POST', '/admins', added, admin)).status, 409);
  const login = await call('POST', '/auth/login', added);
  assert.equal(login.data.user.role, 'admin');
  const list = await call('GET', '/admins', undefined, login.data.user.token);
  assert.equal(list.status, 200);
  assert.ok(list.data.items.every((a) => !('password_hash' in a)));
});
