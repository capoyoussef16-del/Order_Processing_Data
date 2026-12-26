
const authService = require('./auth.service');
const validateDetails = require('./details.validation');

async function register(req, res) {
    try {
        const { username, firstName, lastName, email, password, phone, address } = req.body || {};

        if (!username || !firstName || !lastName || !email || !password || !phone || !address) {
            return res.status(400).json({
                error: 'Username, first name, last name, email, password, phone number and address are required'
            });
        }

        if (!/^[A-Za-z0-9_.-]{3,50}$/.test(username)) {
            return res.status(400).json({
                error: 'Username must be 3-50 characters: letters, numbers, dot, dash or underscore'
            });
        }

        const detailsError = validateDetails({ firstName, lastName, email, phone, address });
        if (detailsError) {
            return res.status(400).json({ error: detailsError });
        }

        if (typeof password !== 'string' || password.length < 8 || !password.trim()) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters, not only spaces'
            });
        }

        const user = await authService.register(
            String(username).trim(),
            String(firstName).trim(),
            String(lastName).trim(),
            String(email).trim(),
            password,
            String(phone).trim(),
            String(address).trim()
        );

        res.status(201).json({
            message: 'Registration successful',
            user
        });

    } catch (err) {
        if (err.message === 'Email already registered' || err.message === 'Username already taken') {
            return res.status(409).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
}


async function login(req, res) {
    try {
        const { email, password } = req.body || {};   // email may also be a username

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email (or username) and password are required'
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
