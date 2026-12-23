require('dotenv').config();   // must run before db.js reads the settings
const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());      // lets us read JSON request bodies

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');        // forgetting await would hide errors
    res.json({ status: 'ok' });
  } catch (err) {
    console.error(err.message);        // details stay in the terminal
    res.status(500).json({ error: 'Database connection failed' });
  }
});

const port = process.env.PORT || 5000;
app.use('/api/books', require('./modules/catalog/book.routes'));
app.use('/api/publishers', require('./modules/catalog/publisher.routes'));
app.use('/api/authors', require('./modules/catalog/author.routes'));
app.use('/api/publisher-orders', require('./modules/inventory/order.routes'));
app.listen(port, () => console.log(`Server on port ${port}`));