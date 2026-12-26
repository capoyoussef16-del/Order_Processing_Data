const db = require('../../config/db');
const bcrypt = require('bcryptjs');

async function getProfile(userId) {
    const [rows] = await db.query(
        `SELECT
            Users.username,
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

async function updateProfile(userId, p) {
    const conn = await db.getConnection();
    try {
        // Both tables change together or not at all
        await conn.beginTransaction();

        await conn.query(
            'UPDATE Users SET username = ?, email = ? WHERE user_id = ?',
            [p.username, p.email, userId]
        );

        const [result] = await conn.query(
            `UPDATE Customers
             SET first_name = ?, last_name = ?, phone = ?, address = ?
             WHERE user_id = ?`,
            [p.firstName, p.lastName, p.phone, p.address, userId]
        );

        if (result.affectedRows === 0) {
            throw new Error('Customer not found');
        }

        await conn.commit();
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }

    return getProfile(userId);
}

async function changePassword(userId, currentPassword, newPassword) {
    const [rows] = await db.query(
        'SELECT password_hash FROM Users WHERE user_id = ?',
        [userId]
    );

    if (rows.length === 0) {
        throw new Error('Customer not found');
    }

    const matches = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!matches) {
        throw new Error('Current password is incorrect');
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE Users SET password_hash = ? WHERE user_id = ?', [newHash, userId]);
}

module.exports = { getProfile, updateProfile, changePassword };
