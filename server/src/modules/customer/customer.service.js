const db = require('../../config/db');

async function getProfile(userId) {
    const [rows] = await db.query(
        `SELECT
            Users.email,
            Customers.first_name,
            Customers.last_name,
            Customers.phone,
            Customers.address
         FROM Users
         JOIN Customers ON Users.user_id = Customers.user_id
         WHERE Users.user_id = ?`,
        [userId]
    );

    if (rows.length === 0) {
        throw new Error('Customer not found');
    }

    return rows[0];
}

async function updateProfile(userId, firstName, lastName, phone, address) {
    const [result] = await db.query(
        `UPDATE Customers
         JOIN Users ON Customers.user_id = Users.user_id
         SET
            Customers.first_name = ?,
            Customers.last_name = ?,
            Customers.phone = ?,
            Customers.address = ?
         WHERE Users.user_id = ?`,
        [firstName, lastName, phone || null, address || null, userId]
    );

    if (result.affectedRows === 0) {
        throw new Error('Customer not found');
    }

    return getProfile(userId);
}

module.exports = { getProfile, updateProfile };