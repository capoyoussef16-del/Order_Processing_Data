
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

const port = process.env.PORT || 5000;

app.use('/api/books', require('./modules/catalog/book.routes'));
app.use('/api/publishers', require('./modules/catalog/publisher.routes'));
app.use('/api/authors', require('./modules/catalog/author.routes'));
app.use('/api/publisher-orders', require('./modules/inventory/order.routes'));
app.use('/api/auth', require('./modules/customer/auth.routes'));
app.use('/api/customer', require('./modules/customer/customer.routes'));
app.use('/api/cart', require('./modules/customer/cart.routes'));
app.use('/api/orders', require('./modules/customer/order.routes'));
app.use('/api/admins', require('./modules/customer/admin.routes'));
app.use('/api/reports', require('./modules/reports/report.routes'));

app.listen(port, () => console.log(`Server on port ${port}`));
