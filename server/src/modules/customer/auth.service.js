const db = require('../../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


async function register(firstName, lastName, email, password, phone, address) {
    // Check if email already exists
    const [existing] = await db.query(
        'SELECT user_id FROM Users WHERE email = ?',
        [email]
    );

    if (existing.length > 0) {
        throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and customer in one transaction
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [userResult] = await connection.query(
            `INSERT INTO Users (email, password_hash, role)
             VALUES (?, ?, 'customer')`,
            [email, passwordHash]
        );

        await connection.query(
            `INSERT INTO Customers
             (user_id, first_name, last_name, phone, address)
             VALUES (?, ?, ?, ?, ?)`,
            [
                userResult.insertId,
                firstName,
                lastName,
                phone || null,
                address || null
            ]
        );

        await connection.commit();

        return {
            userId: userResult.insertId,
            email
        };

    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}


async function login(email, password) {
    // Find user by email
    const [users] = await db.query(
        'SELECT user_id, email, password_hash, role FROM Users WHERE email = ?',
        [email]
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
        email: user.email,
        role: user.role,
        token
    };
}


module.exports = { register, login };
