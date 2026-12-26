const bcrypt = require('bcryptjs');
const db = require('../../config/db');
const { EMAIL } = require('./details.validation');

// password_hash is never selected, so it never leaves the server
async function list(req, res) {
    try {
        const [rows] = await db.query(
            `SELECT user_id AS userId, username, email, created_at AS createdAt
             FROM Users WHERE role = 'admin' ORDER BY username`
        );
        res.json({ items: rows });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Could not load admins' });
    }
}

async function create(req, res) {
    const { username, email, password } = req.body || {};

    if (typeof username !== 'string' || !/^[A-Za-z0-9_.-]{3,50}$/.test(username)) {
        return res.status(400).json({
            error: 'Username must be 3-50 characters: letters, numbers, dot, dash or underscore'
        });
    }
    if (typeof email !== 'string' || !EMAIL.test(email.trim())) {
        return res.status(400).json({ error: 'Invalid email address' });
    }
    if (typeof password !== 'string' || password.length < 8 || !password.trim()) {
        return res.status(400).json({ error: 'Password must be at least 8 characters, not only spaces' });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            `INSERT INTO Users (username, email, password_hash, role)
             VALUES (?, ?, ?, 'admin')`,
            [username, email.trim(), passwordHash]
        );
        res.status(201).json({ userId: result.insertId, username, email: email.trim() });
    } catch (err) {
        // username and email are UNIQUE in the database
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'That username or email is already in use' });
        }
        console.error(err.message);
        res.status(500).json({ error: 'Could not add admin' });
    }
}

module.exports = { list, create };
