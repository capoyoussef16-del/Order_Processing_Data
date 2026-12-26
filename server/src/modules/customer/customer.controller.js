const customerService = require('./customer.service');

async function getProfile(req, res) {
    try {
        const profile = await customerService.getProfile(req.user.userId);
        res.json(profile);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve profile' });
    }
}

async function updateProfile(req, res) {
    try {
        const { username, email, firstName, lastName, phone, address } = req.body || {};

        if (!username || !email || !firstName || !lastName || !phone || !address) {
            return res.status(400).json({
                error: 'Username, email, first name, last name, phone number and address are required'
            });
        }

        if (!/^[A-Za-z0-9_.-]{3,50}$/.test(username)) {
            return res.status(400).json({
                error: 'Username must be 3-50 characters: letters, numbers, dot, dash or underscore'
            });
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({ error: 'Invalid email address' });
        }

        const profile = await customerService.updateProfile(req.user.userId, {
            username: username.trim(), email, firstName, lastName, phone, address
        });

        res.json({
            message: 'Profile updated successfully',
            profile
        });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'That email or username is already in use' });
        }
        console.error(err);
        res.status(500).json({ error: 'Failed to update profile' });
    }
}

async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body || {};

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                error: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                error: 'New password must be at least 8 characters'
            });
        }

        await customerService.changePassword(req.user.userId, currentPassword, newPassword);
        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        if (err.message === 'Current password is incorrect') {
            return res.status(400).json({ error: err.message });
        }
        console.error(err);
        res.status(500).json({ error: 'Failed to change password' });
    }
}

module.exports = { getProfile, updateProfile, changePassword };
