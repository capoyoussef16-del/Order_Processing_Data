
const authService = require('./auth.service');

async function register(req, res) {
    try {
        const { firstName, lastName, email, password, phone, address } = req.body;

        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                error: 'First name, last name, email, and password are required'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: "Enter a valid email address" });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters'
            });
        }

        const user = await authService.register(
            firstName,
            lastName,
            email,
            password,
            phone,
            address
        );

        res.status(201).json({
            message: 'Registration successful',
            user
        });

    } catch (err) {
        if (err.message === 'Email already registered') {
            return res.status(409).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
}


async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        const user = await authService.login(email, password);

        res.json({
            message: 'Login successful',
            user
        });

    } catch (err) {
        if (err.message === 'Invalid email or password') {
            return res.status(401).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
}


module.exports = { register, login };
