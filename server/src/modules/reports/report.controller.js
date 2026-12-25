const service = require('./report.service');

const isDate = (v) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

const bad = (res, error) => res.status(400).json({ error });

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not load report' });
  }
};

exports.sales = handle(async (req, res) => {
  const { from, to } = req.query;
  if (!isDate(from) || !isDate(to)) return bad(res, 'from and to are required (YYYY-MM-DD)');
  if (from > to) return bad(res, 'from must not be after to');
  res.json({ from, to, ...(await service.sales(from, to)) });
});

exports.topCustomers = handle(async (req, res) => {
  res.json({ items: await service.topCustomers() });
});

exports.topBooks = handle(async (req, res) => {
  const { category, from, to } = req.query;
  if (typeof category !== 'string' || !category.trim()) return bad(res, 'category is required');
  if ((from && !isDate(from)) || (to && !isDate(to))) return bad(res, 'Dates must be YYYY-MM-DD');
  if (from && to && from > to) return bad(res, 'from must not be after to');
  res.json({ items: await service.topBooks(category.trim(), from, to) });
});

exports.replenishments = handle(async (req, res) => {
  const { isbn } = req.query;
  if (typeof isbn !== 'string' || !/^(\d{13}|\d{9}[\dX])$/.test(isbn)) {
    return bad(res, 'A valid isbn is required');
  }
  const report = await service.replenishments(isbn);
  if (!report) return res.status(404).json({ error: 'Book not found' });
  res.json(report);
});

exports.pendingOrders = handle(async (req, res) => {
  res.json({ items: await service.pendingOrders() });
});
