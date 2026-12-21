const db = require('../../config/db');

exports.listBooks = async (search = '', category = '') => {
  let sql = `
    SELECT book_id AS bookId, isbn, title, category, price,
           stock_quantity AS stock, publisher_id AS publisherId
    FROM Books
    WHERE (title LIKE ? OR isbn LIKE ?)`;
  const params = [`%${search}%`, `%${search}%`];   // % means "any text"

  if (category) {
    sql += ' AND category = ?';   // we add fixed SQL, never user input
    params.push(category);
  }

  const [rows] = await db.query(sql + ' ORDER BY title', params);
  return rows;
};

exports.getBook = async (id) => {
  const [rows] = await db.query(
    `SELECT book_id AS bookId, isbn, title, category, price,
            stock_quantity AS stock, publisher_id AS publisherId
     FROM Books
     WHERE book_id = ?`,   // ? is filled safely from the array below
    [id]
  );
  return rows[0];          // undefined if no book matched
};

exports.createBook = async (b) => {
  const [result] = await db.query(
    `INSERT INTO Books (isbn, title, category, price, stock_quantity, publisher_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [b.isbn, b.title, b.category, b.price, b.stock, b.publisherId]
  );
  return exports.getBook(result.insertId);   // return the saved book
};

exports.updateBook = async (id, b) => {
  await db.query(
    `UPDATE Books SET isbn = ?, title = ?, category = ?, price = ?,
            stock_quantity = ?, publisher_id = ?
     WHERE book_id = ?`,   // without WHERE, every book would change
    [b.isbn, b.title, b.category, b.price, b.stock, b.publisherId, id]
  );
  return exports.getBook(id);   // undefined if the id doesn't exist
};