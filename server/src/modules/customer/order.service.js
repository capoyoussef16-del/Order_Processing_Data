
const db = require('../../config/db');
const validatePayment = require('./payment.validation');

async function checkout(userId, paymentMethod, details) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Get the customer's ID
        const [customers] = await connection.query(
            'SELECT customer_id FROM Customers WHERE user_id = ?',
            [userId]
        );

        if (customers.length === 0) {
            throw new Error('Customer not found');
        }

        const customerId = customers[0].customer_id;

        // Get the customer's cart items and lock the book rows
        const [items] = await connection.query(
            `SELECT
                Books.book_id,
                Books.title,
                Books.price,
                Books.stock_quantity,
                CartItems.quantity
             FROM Carts
             JOIN CartItems ON Carts.cart_id = CartItems.cart_id
             JOIN Books ON CartItems.book_id = Books.book_id
             WHERE Carts.customer_id = ?
             FOR UPDATE`,
            [customerId]
        );

        if (items.length === 0) {
            throw new Error('Cart is empty');
        }

        // Calculate the total using database prices
        let totalAmount = 0;

        for (const item of items) {
            if (item.quantity > item.stock_quantity) {
                throw new Error(`Not enough stock for ${item.title}`);
            }

            totalAmount += Number(item.price) * item.quantity;
        }

        // Create the order
        const [orderResult] = await connection.query(
            `INSERT INTO CustomerOrders (customer_id, total_amount)
             VALUES (?, ?)`,
            [customerId, totalAmount]
        );

        const orderId = orderResult.insertId;

        // Save order items and deduct stock
        for (const item of items) {
            await connection.query(
                `INSERT INTO CustomerOrderItems
                 (order_id, book_id, quantity, unit_price)
                 VALUES (?, ?, ?, ?)`,
                [orderId, item.book_id, item.quantity, item.price]
            );

            await connection.query(
                `UPDATE Books
                 SET stock_quantity = stock_quantity - ?
                 WHERE book_id = ?`,
                [item.quantity, item.book_id]
            );
        }

        // Every payment starts as pending
        const [paymentResult] = await connection.query(
            `INSERT INTO Payments
             (order_id, amount, payment_method, payment_status)
             VALUES (?, ?, ?, 'pending')`,
            [orderId, totalAmount, paymentMethod]
        );

        // Validate the details. An error here rolls back the whole order.
        const paymentError = validatePayment(paymentMethod, details);
        if (paymentError) {
            const err = new Error(paymentError);
            err.name = 'PaymentError';
            throw err;
        }

        // Details accepted: the payment is now paid
        await connection.query(
            "UPDATE Payments SET payment_status = 'paid' WHERE payment_id = ?",
            [paymentResult.insertId]
        );

        // Clear the cart
        await connection.query(
            `DELETE CartItems
             FROM CartItems
             JOIN Carts ON CartItems.cart_id = Carts.cart_id
             WHERE Carts.customer_id = ?`,
            [customerId]
        );

        await connection.commit();

        return {
            message: 'Order placed successfully',
            orderId,
            totalAmount
        };

    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}


async function getOrders(userId) {
    const [orders] = await db.query(
        `SELECT
            CustomerOrders.order_id,
            CustomerOrders.total_amount,
            CustomerOrders.created_at
         FROM CustomerOrders
         JOIN Customers
            ON CustomerOrders.customer_id = Customers.customer_id
         WHERE Customers.user_id = ?
         ORDER BY CustomerOrders.created_at DESC`,
        [userId]
    );

    return orders;
}

async function getOrderDetails(userId, orderId) {
    const [orders] = await db.query(
        `SELECT
            CustomerOrders.order_id,
            CustomerOrders.total_amount,
            CustomerOrders.created_at,
            Payments.payment_method,
            Payments.payment_status
         FROM CustomerOrders
         JOIN Customers
            ON CustomerOrders.customer_id = Customers.customer_id
         LEFT JOIN Payments
            ON CustomerOrders.order_id = Payments.order_id
         WHERE Customers.user_id = ?
            AND CustomerOrders.order_id = ?`,
        [userId, orderId]
    );

    if (orders.length === 0) {
        throw new Error('Order not found');
    }

    const [items] = await db.query(
        `SELECT
            Books.title,
            Books.isbn,
            CustomerOrderItems.book_id,
            CustomerOrderItems.quantity,
            CustomerOrderItems.unit_price,
            (CustomerOrderItems.quantity * CustomerOrderItems.unit_price) AS subtotal
         FROM CustomerOrderItems
         JOIN Books
            ON CustomerOrderItems.book_id = Books.book_id
         WHERE CustomerOrderItems.order_id = ?`,
        [orderId]
    );

    return {
        ...orders[0],
        items
    };
}


module.exports = {checkout,getOrders,getOrderDetails};
