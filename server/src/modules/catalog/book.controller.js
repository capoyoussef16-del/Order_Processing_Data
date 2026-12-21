const service = require("./book.service");

const isText = (v) => typeof v === "string" && v.trim() !== "";

const isValidBook = (b) =>
  isText(b.isbn) &&
  /^(\d{13}|\d{9}[\dX])$/.test(b.isbn) &&
  isText(b.title) &&
  isText(b.category) &&
  typeof b.price === "number" &&
  b.price >= 0 &&
  Number.isInteger(b.stock) &&
  b.stock >= 0 &&
  Number.isInteger(b.publisherId);

exports.list = async (req, res) => {
  try {
    const { search, category } = req.query; // the part after ? in the URL
    res.json({ items: await service.listBooks(search, category) });
  } catch (err) {
    console.error(err.message); // real reason stays in the terminal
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

  try {
    res.status(201).json(await service.createBook(b));
  } catch (err) {
    console.error(err.message);
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ error: "ISBN already exists" });
    if (err.code === "ER_NO_REFERENCED_ROW_2")
      return res.status(400).json({ error: "Publisher not found" });
    res.status(500).json({ error: "Could not add book" });
  }
};

exports.update = async (req, res) => {
  const b = req.body || {};
  if (!isValidBook(b)) return res.status(400).json({ error: 'Invalid or missing book fields' });

  try {
    const book = await service.updateBook(req.params.id, b);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'ISBN already exists' });
    if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Publisher not found' });
    res.status(500).json({ error: 'Could not update book' });
  }
};