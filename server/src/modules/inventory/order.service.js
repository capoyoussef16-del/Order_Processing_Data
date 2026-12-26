const db = require('../../config/db');

const SQL = `
  SELECT o.order_id AS orderId, o.quantity, o.status,
                 o.created_at AS createdAt, o.received_at AS receivedAt,
         b.title AS book, p.name AS publisher
  FROM PublisherOrders o
  JOIN Books b ON b.book_id = o.book_id
  JOIN Publishers p ON p.publisher_id = o.publisher_id`;

exports.listOrders = async () => {
  const [rows] = await db.query(SQL + ' ORDER BY o.order_id DESC');
  return rows;
};

exports.getOrder = async (id) => {
  const [rows] = await db.query(SQL + ' WHERE o.order_id = ?', [id]);
  return rows[0];
};
exports.receiveOrder = async (id) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query(
      'SELECT book_id, quantity, status FROM PublisherOrders WHERE order_id = ? FOR UPDATE',
      [id]);
    const order = rows[0];

    if (!order || order.status !== 'pending') {
      await conn.rollback();
      return order ? 'already_received' : 'not_found';
    }
    await conn.query(
      "UPDATE PublisherOrders SET status = 'Confirmed', received_at = NOW() WHERE order_id = ?",
      [id]);
    await conn.query(
      'UPDATE Books SET stock_quantity = stock_quantity + ? WHERE book_id = ?',
      [order.quantity, order.book_id]);
    await conn.commit();
    return 'ok';
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};