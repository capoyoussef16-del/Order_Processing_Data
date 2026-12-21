// author.service.js
const db = require('../../config/db');

exports.listAuthors = async () => {
  const [rows] = await db.query(
    'SELECT author_id AS authorId, name FROM Authors ORDER BY name');
  return rows;
};

exports.createAuthor = async (name) => {
  const [result] = await db.query('INSERT INTO Authors (name) VALUES (?)', [name]);
  return { authorId: result.insertId, name };
};

exports.updateAuthor = async (id, name) => {
  const [result] = await db.query('UPDATE Authors SET name = ? WHERE author_id = ?', [name, id]);
  return result.affectedRows > 0 ? { authorId: Number(id), name } : null;
};

exports.deleteAuthor = async (id) => {
  const [result] = await db.query('DELETE FROM Authors WHERE author_id = ?', [id]);
  return result.affectedRows > 0;
};