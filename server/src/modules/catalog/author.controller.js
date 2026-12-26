// author.controller.js
const service = require('./author.service');

// 2-150 characters, at least one letter, no digits
const isName = (v) => typeof v === 'string' && /^(?!.*\d)(?=.*\p{L}).{2,150}$/u.test(v.trim());
const BAD_NAME = 'Author name must be 2-150 characters, with letters and no numbers';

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
  if (!isName(name)) {
    return res.status(400).json({ error: BAD_NAME });
  }
  try {
    res.status(201).json(await service.createAuthor(name.trim()));
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Author already exists' });
    res.status(500).json({ error: 'Could not add author' });
  }
};

exports.update = async (req, res) => {
  const name = req.body?.name;
  if (!isName(name)) {
    return res.status(400).json({ error: BAD_NAME });
  }
  try {
    const author = await service.updateAuthor(req.params.id, name.trim());
    if (!author) return res.status(404).json({ error: 'Author not found' });
    res.json(author);
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Author already exists' });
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