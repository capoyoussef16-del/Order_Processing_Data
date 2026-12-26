const db = require("../../config/db");

exports.listBooks = async (search = '', category = '', author = '', publisher = '') => {
  let sql = `
    SELECT DISTINCT b.book_id AS bookId, b.isbn, b.title, b.category, b.price,
           b.stock_quantity AS stock, b.publisher_id AS publisherId,
           b.publication_year AS publicationYear,
           b.reorder_threshold AS threshold
    FROM Books b
    JOIN Publishers p ON p.publisher_id = b.publisher_id
    LEFT JOIN BookAuthors ba ON ba.book_id = b.book_id
    LEFT JOIN Authors a ON a.author_id = ba.author_id
    WHERE (b.title LIKE ? OR b.isbn LIKE ?)`;
  const params = [`%${search}%`, `%${search}%`];

  if (category) { sql += ' AND b.category = ?'; params.push(category); }
  if (author) { sql += ' AND a.name LIKE ?'; params.push(`%${author}%`); }
  if (publisher) { sql += ' AND p.name LIKE ?'; params.push(`%${publisher}%`); }

  const [rows] = await db.query(sql + ' ORDER BY b.title', params);
  return rows;
};

exports.getBook = async (id) => {
  const [rows] = await db.query(
    `SELECT b.book_id AS bookId, b.isbn, b.title, b.category, b.price,
            b.stock_quantity AS stock, b.reorder_threshold AS threshold, b.publisher_id AS publisherId,
            p.name AS publisherName, b.publication_year AS publicationYear
     FROM Books b JOIN Publishers p ON p.publisher_id = b.publisher_id
     WHERE b.book_id = ?`,
    [id],
  );
  if (!rows[0]) return undefined;
  const [authors] = await db.query(
    `SELECT a.author_id AS authorId, a.name
     FROM Authors a JOIN BookAuthors ba ON ba.author_id = a.author_id
     WHERE ba.book_id = ?`,
    [id],
  );
  return { ...rows[0], authors };
};

exports.createBook = async (b) => {
  const conn = await db.getConnection(); // a transaction needs one connection
  let bookId;
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
 `INSERT INTO Books (isbn, title, publication_year, category, price, stock_quantity, reorder_threshold, publisher_id)
 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
[b.isbn, b.title, b.publicationYear, b.category, b.price, b.stock, b.threshold, b.publisherId],
    );
    bookId = result.insertId;

    for (const authorId of b.authorIds || []) {
      await conn.query(
        "INSERT INTO BookAuthors (book_id, author_id) VALUES (?, ?)",
        [bookId, authorId],
      );
    }
    await conn.commit(); // save everything
  } catch (err) {
    await conn.rollback(); // undo everything
    throw err; // the controller sends the response
  } finally {
    conn.release(); // or the pool eventually runs out
  }
  return exports.getBook(bookId);
};

exports.updateBook = async (id, b) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
        const [result] = await conn.query(
      `UPDATE Books SET isbn = ?, title = ?, category = ?, price = ?,
              stock_quantity = ?, reorder_threshold = ?, publisher_id = ?, publication_year = ?
       WHERE book_id = ?`,
      [b.isbn, b.title, b.category, b.price, b.stock, b.threshold, b.publisherId, b.publicationYear, id],
    );
    // only touch links if the book exists and authorIds was sent
    if (result.affectedRows > 0 && b.authorIds !== undefined) {
      await conn.query("DELETE FROM BookAuthors WHERE book_id = ?", [id]);
      for (const authorId of b.authorIds) {
        await conn.query(
          "INSERT INTO BookAuthors (book_id, author_id) VALUES (?, ?)",
          [id, authorId],
        );
      }
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback(); // the old authors come back
    throw err;
  } finally {
    conn.release();
  }
  return exports.getBook(id);
};

exports.deleteBook = async (id) => {
  const [result] = await db.query("DELETE FROM Books WHERE book_id = ?", [id]);
  return result.affectedRows > 0; // false if nothing matched
};
