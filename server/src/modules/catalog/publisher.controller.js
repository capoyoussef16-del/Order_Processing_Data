// publisher.controller.js
const service = require('./publisher.service');

exports.list = async (req, res) => {
  try {
    res.json({ items: await service.listPublishers() });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not load publishers' });
  }
};

const save = async (req, res, action, okStatus) => {
  const p = req.body || {};
  if (typeof p.name !== 'string' || !p.name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  try {
    const publisher = await action(p);
    if (!publisher) return res.status(404).json({ error: 'Publisher not found' });
    res.status(okStatus).json(publisher);
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Publisher already exists' });
    res.status(500).json({ error: 'Could not save publisher' });
  }
};

exports.remove = async (req, res) => {
  try {
    const deleted = await service.deletePublisher(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Publisher not found' });
    res.status(204).end();
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {   // still linked to a book
      return res.status(409).json({ error: 'Publisher still has books' });
    }
    res.status(500).json({ error: 'Could not delete publisher' });
  }
};

exports.create = (req, res) => save(req, res, (p) => service.createPublisher(p), 201);
exports.update = (req, res) =>
  save(req, res, (p) => service.updatePublisher(req.params.id, p), 200);