// publisher.controller.js
const service = require('./publisher.service');
const { EMAIL, phoneError } = require('../customer/details.validation');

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
  // email and phone are optional, but must be well formed when given
  const email = String(p.email || '').trim();
  const phone = String(p.phone || '').trim();
  if (email && !EMAIL.test(email)) return res.status(400).json({ error: 'Invalid email address' });
  if (phone && phoneError(phone)) return res.status(400).json({ error: phoneError(phone) });

  if (p.name.trim().length > 150) return res.status(400).json({ error: 'Name can be up to 150 characters' });
  if (String(p.address || '').trim().length > 255) {
    return res.status(400).json({ error: 'Address can be up to 255 characters' });
  }

  const clean = {
    name: p.name.trim(),
    email: email.toLowerCase(),
    phone: phone.replace(/[ -]/g, ''),   // one stored format, so duplicates are caught
    address: String(p.address || '').trim(),
  };
  try {
    const publisher = await action(clean);
    if (!publisher) return res.status(404).json({ error: 'Publisher not found' });
    res.status(okStatus).json(publisher);
  } catch (err) {
    console.error(err.message);
    if (err.code === 'ER_DUP_ENTRY') {
      // the database message names the column that clashed
      const field = /for key '.*(email|phone)'/.exec(err.message)?.[1] || 'name';
      return res.status(409).json({ error: `Another publisher already uses this ${field}` });
    }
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