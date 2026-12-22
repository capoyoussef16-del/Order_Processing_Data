// publisher.service.js
const db = require('../../config/db');

exports.listPublishers = async () => {
  const [rows] = await db.query(
    `SELECT publisher_id AS publisherId, name, email, phone, address
     FROM Publishers ORDER BY name`);
  return rows;
};

exports.createPublisher = async (p) => {
  const [result] = await db.query(
    'INSERT INTO Publishers (name, email, phone, address) VALUES (?, ?, ?, ?)',
    [p.name, p.email || null, p.phone || null, p.address || null]   // optional fields
  );
  return { publisherId: result.insertId, name: p.name, email: p.email || null,
           phone: p.phone || null, address: p.address || null };
};

exports.updatePublisher = async (id, p) => {
  const [result] = await db.query(
    'UPDATE Publishers SET name = ?, email = ?, phone = ?, address = ? WHERE publisher_id = ?',
    [p.name, p.email || null, p.phone || null, p.address || null, id]
  );
  if (result.affectedRows === 0) return null;   // no such publisher
  return { publisherId: Number(id), name: p.name, email: p.email || null,
           phone: p.phone || null, address: p.address || null };
};

exports.deletePublisher = async (id) => {
  const [result] = await db.query('DELETE FROM Publishers WHERE publisher_id = ?', [id]);
  return result.affectedRows > 0;
};