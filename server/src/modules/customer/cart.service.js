const db = require('../../config/db');

async function getCart(userId) {
    const [rows] = await db.query(
        `SELECT
            Books.book_id,
            Books.title,
            Books.price,
            Books.stock_quantity,
            CartItems.quantity,
            (Books.price * CartItems.quantity) AS subtotal
         FROM Users
         JOIN Customers ON Users.user_id = Customers.user_id
         JOIN Carts ON Customers.customer_id = Carts.customer_id
         JOIN CartItems ON Carts.cart_id = CartItems.cart_id
         JOIN Books ON CartItems.book_id = Books.book_id
         WHERE Users.user_id = ?`,
        [userId]
    );

    return rows;
}

async function addToCart(userId, bookId, quantity) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [customers] = await connection.query(
            'SELECT customer_id FROM Customers WHERE user_id = ?',
            [userId]
        );

        if (customers.length === 0) {
            throw new Error('Customer not found');
        }

        const customerId = customers[0].customer_id;

        const [books] = await connection.query(
            'SELECT stock_quantity FROM Books WHERE book_id = ?',
            [bookId]
        );

        if (books.length === 0) {
            throw new Error('Book not found');
        }

        let [carts] = await connection.query(
            'SELECT cart_id FROM Carts WHERE customer_id = ?',
            [customerId]
        );

        if (carts.length === 0) {
            const [result] = await connection.query(
                'INSERT INTO Carts (customer_id) VALUES (?)',
                [customerId]
            );

            carts = [{ cart_id: result.insertId }];
        }

        const cartId = carts[0].cart_id;

        const [items] = await connection.query(
            `SELECT quantity FROM CartItems
             WHERE cart_id = ? AND book_id = ?`,
            [cartId, bookId]
        );

        const currentQuantity = items.length > 0 ? items[0].quantity : 0;

        if (currentQuantity + quantity > books[0].stock_quantity) {
            throw new Error('Not enough stock available');
        }

        await connection.query(
            `INSERT INTO CartItems (cart_id, book_id, quantity)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
            [cartId, bookId, quantity]
        );

        await connection.commit();

        return { message: 'Book added to cart successfully' };

    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}


async function updateCartItem(userId, bookId, quantity) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [items] = await connection.query(
            `SELECT
                CartItems.quantity,
                Books.stock_quantity
             FROM CartItems
             JOIN Carts ON CartItems.cart_id = Carts.cart_id
             JOIN Customers ON Carts.customer_id = Customers.customer_id
             JOIN Books ON CartItems.book_id = Books.book_id
             WHERE Customers.user_id = ?
               AND CartItems.book_id = ?
             FOR UPDATE`,
            [userId, bookId]
        );

        if (items.length === 0) {
            throw new Error('Cart item not found');
        }

        if (quantity > items[0].stock_quantity) {
            throw new Error('Not enough stock available');
        }

        await connection.query(
            `UPDATE CartItems
             JOIN Carts ON CartItems.cart_id = Carts.cart_id
             JOIN Customers ON Carts.customer_id = Customers.customer_id
             SET CartItems.quantity = ?
             WHERE Customers.user_id = ?
               AND CartItems.book_id = ?`,
            [quantity, userId, bookId]
        );

        await connection.commit();

        return { message: 'Cart quantity updated successfully' };

    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}

async function removeCartItem(userId, bookId) {
    const [result] = await db.query(
        `DELETE CartItems FROM CartItems
         JOIN Carts ON CartItems.cart_id = Carts.cart_id
         JOIN Customers ON Carts.customer_id = Customers.customer_id
         WHERE Customers.user_id = ? AND CartItems.book_id = ?`,
        [userId, bookId]
    );

    if (result.affectedRows === 0) {
        throw new Error('Cart item not found');
    }

    return { message: 'Book removed from cart successfully' };
}

async function clearCart(userId) {
    const [result] = await db.query(
        `DELETE CartItems FROM CartItems
         JOIN Carts ON CartItems.cart_id = Carts.cart_id
         JOIN Customers ON Carts.customer_id = Customers.customer_id
         WHERE Customers.user_id = ?`,
        [userId]
    );

    return { message: 'Cart cleared successfully' };
}

module.exports = {getCart,addToCart,updateCartItem,removeCartItem,clearCart};