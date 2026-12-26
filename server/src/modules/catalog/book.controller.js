const service = require("./book.service");

const isText = (v) => typeof v === "string" && v.trim() !== "";

const CATEGORIES = ['Science', 'Art', 'Religion', 'History', 'Geography'];

const isValidBook = (b) =>
  isText(b.isbn) &&
  /^(\d{13}|\d{9}[\dX])$/.test(b.isbn) &&
  isText(b.title) &&
  CATEGORIES.includes(b.category) &&
  Number.isInteger(b.publicationYear) &&
  b.publicationYear >= 1000 && b.publicationYear <= new Date().getFullYear() &&
  typeof b.price === "number" &&
  b.price >= 0 &&
  Number.isInteger(b.stock) &&
  b.stock >= 0 &&
  Number.isInteger(b.publisherId) &&
  Number.isInteger(b.threshold) &&
  b.threshold >= 0;

// Limits of the database columns
const sizeError = (b) => {
  if (b.title.trim().length > 200) return 'Title can be up to 200 characters';
  if (b.price > 99999999.99) return 'Price is too large';
  if (b.stock > 1000000 || b.threshold > 1000000) return 'Stock and minimum stock can be up to 1,000,000';
  return '';
};

exports.list = async (req, res) => {
  try {
    const { search, category, author, publisher } = req.query;
    res.json({ items: await service.listBooks(search, category, author, publisher) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not load books" });
  }
};

exports.getOne = async (req, res) => {
  try {
    // req.params.id is the :id part of the URL
    const book = await service.getBook(req.params.id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" }); // return stops here
    }
    res.json(book);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not load book" });
  }
};

exports.create = async (req, res) => {
  const b = req.body || {};
  if (!isValidBook(b))
    return res.status(400).json({ error: "Invalid or missing book fields" });
  if (sizeError(b)) return res.status(400).json({ error: sizeError(b) });
    if (!Array.isArray(b.authorIds) || b.authorIds.length === 0 ||
      !b.authorIds.every(Number.isInteger)) {
    return res.status(400).json({ error: 'A book needs at least one author' });
  }
  try {
    res.status(201).json(await service.createBook(b));
  } catch (err) {
    console.error(err.message);
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ error: "ISBN already exists" });
    if (err.code === "ER_NO_REFERENCED_ROW_2")
      return res.status(400).json({ error: "Publisher/Author not found" });
    res.status(500).json({ error: "Could not add book" });
  }
};

exports.update = async (req, res) => {
  const b = req.body || {};
  if (!isValidBook(b)) return res.status(400).json({ error: 'Invalid or missing book fields' });
  if (sizeError(b)) return res.status(400).json({ error: sizeError(b) });
    if (b.authorIds !== undefined &&
      (!Array.isArray(b.authorIds) || b.authorIds.length === 0 ||
       !b.authorIds.every(Number.isInteger))) {
    return res.status(400).json({ error: 'A book needs at least one author' });
  }
  try {
    const book = await service.updateBook(req.params.id, b);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ISBN already exists' });
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Publisher/Author not found' });
    res.status(500).json({ error: 'Could not update book' });
  }
};

exports.remove = async (req, res) => {
  try {
    const deleted = await service.deleteBook(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Book not found' });
    res.status(204).end();   // success, nothing to send back
  } catch (err) {
    console.error(err.message);
    // another table (such as order items) still points at this book
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'Book is used in orders and cannot be deleted' });
    }
    res.status(500).json({ error: 'Could not delete book' });
  }
};