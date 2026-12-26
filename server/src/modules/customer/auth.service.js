const db = require('../../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


async function register(username, firstName, lastName, email, password, phone, address) {
    // Check if the email or username is already used
    const [existing] = await db.query(
        'SELECT email, username FROM Users WHERE email = ? OR username = ?',
        [email, username]
    );

    if (existing.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Email already registered');
    }
    if (existing.length > 0) {
        throw new Error('Username already taken');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and customer in one transaction
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [userResult] = await connection.query(
            `INSERT INTO Users (username, email, password_hash, role)
             VALUES (?, ?, ?, 'customer')`,
            [username, email, passwordHash]
        );

        await connection.query(
            `INSERT INTO Customers
             (user_id, first_name, last_name, phone, address)
             VALUES (?, ?, ?, ?, ?)`,
            [userResult.insertId, firstName, lastName, phone, address]
        );

        await connection.commit();

        return {
            userId: userResult.insertId,
            username,
            email
        };

    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}


async function login(identifier, password) {
    // The identifier can be the email or the username
    const [users] = await db.query(
        'SELECT user_id, username, email, password_hash, role FROM Users WHERE email = ? OR username = ?',
        [identifier, identifier]
    );

    if (users.length === 0) {
        throw new Error('Invalid email or password');
    }

    const user = users[0];

    // Compare entered password with hashed password
    const passwordMatch = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatch) {
        throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
        {
            userId: user.user_id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    return {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        role: user.role,
        token
    };
}


module.exports = { register, login };
