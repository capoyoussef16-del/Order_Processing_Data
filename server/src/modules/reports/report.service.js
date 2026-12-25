const db = require('../../config/db');

// A sale = a paid order that was not cancelled
const SOLD = "p.payment_status = 'paid' AND co.status <> 'cancelled'";

exports.sales = async (from, to) => {
  const [[row]] = await db.query(
    `SELECT COUNT(*) AS orderCount,
            COALESCE(SUM(co.total_amount), 0) AS totalSales,
            COALESCE(SUM(i.books), 0) AS booksSold
     FROM CustomerOrders co
     JOIN Payments p ON p.order_id = co.order_id
     LEFT JOIN (SELECT order_id, SUM(quantity) AS books
                FROM CustomerOrderItems GROUP BY order_id) i
            ON i.order_id = co.order_id
     WHERE ${SOLD}
       AND co.created_at >= ? AND co.created_at < DATE_ADD(?, INTERVAL 1 DAY)`,
    [from, to]);
  return {
    orderCount: row.orderCount,
    totalSales: Number(row.totalSales),
    booksSold: Number(row.booksSold),
  };
};

exports.topCustomers = async () => {
  const [rows] = await db.query(
    `SELECT c.customer_id AS customerId, c.first_name AS firstName,
            c.last_name AS lastName, SUM(co.total_amount) AS totalPurchases
     FROM Customers c
     JOIN CustomerOrders co ON co.customer_id = c.customer_id
     JOIN Payments p ON p.order_id = co.order_id
     WHERE ${SOLD} AND co.created_at >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
     GROUP BY c.customer_id, c.first_name, c.last_name
     ORDER BY totalPurchases DESC, c.customer_id
     LIMIT 5`);
  return rows.map((r) => ({ ...r, totalPurchases: Number(r.totalPurchases) }));
};

// from/to are optional: without them the report covers all time
exports.topBooks = async (category, from, to) => {
  let where = `${SOLD} AND b.category = ?`;
  const params = [category];
  if (from) {
    where += ' AND co.created_at >= ?';
    params.push(from);
  }
  if (to) {
    where += ' AND co.created_at < DATE_ADD(?, INTERVAL 1 DAY)';
    params.push(to);
  }
  const [rows] = await db.query(
    `SELECT b.book_id AS bookId, b.isbn, b.title, SUM(coi.quantity) AS totalSold
     FROM Books b
     JOIN CustomerOrderItems coi ON coi.book_id = b.book_id
     JOIN CustomerOrders co ON co.order_id = coi.order_id
     JOIN Payments p ON p.order_id = co.order_id
     WHERE ${where}
     GROUP BY b.book_id, b.isbn, b.title
     ORDER BY totalSold DESC, b.book_id
     LIMIT 3`, params);
  return rows.map((r) => ({ ...r, totalSold: Number(r.totalSold) }));
};

// LEFT JOIN so a book that was never reordered shows 0
exports.replenishments = async (isbn) => {
  const [rows] = await db.query(
    `SELECT b.isbn, b.title, COUNT(po.order_id) AS timesOrdered
     FROM Books b
     LEFT JOIN PublisherOrders po ON po.book_id = b.book_id
     WHERE b.isbn = ?
     GROUP BY b.book_id, b.isbn, b.title`, [isbn]);
  return rows[0];
};

exports.pendingOrders = async () => {
  const [rows] = await db.query(
    `SELECT po.order_id AS orderId, b.isbn, b.title, p.name AS publisher,
            po.quantity, po.created_at AS createdAt
     FROM PublisherOrders po
     JOIN Books b ON b.book_id = po.book_id
     JOIN Publishers p ON p.publisher_id = po.publisher_id
     WHERE po.status = 'pending'
     ORDER BY po.created_at, po.order_id`);
  return rows;
};
