// author.controller.js
const service = require('./author.service');

exports.list = async (req, res) => {
  try {
    res.json({ items: await service.listAuthors() });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not load authors' });
  }
};

exports.create = async (req, res) => {
  const name = req.body?.name;   // ?. avoids a crash if there's no body
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  try {
    res.status(201).json(await service.createAuthor(name.trim()));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not add author' });
  }
};

exports.update = async (req, res) => {
  const name = req.body?.name;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  try {
    const author = await service.updateAuthor(req.params.id, name.trim());
    if (!author) return res.status(404).json({ error: 'Author not found' });
    res.json(author);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not update author' });
  }
};

exports.remove = async (req, res) => {
  try {
    const deleted = await service.deleteAuthor(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Author not found' });
    res.status(204).end();
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {   // still linked to a book
      return res.status(409).json({ error: 'Author still has books' });
    }
    res.status(500).json({ error: 'Could not delete author' });
  }
};