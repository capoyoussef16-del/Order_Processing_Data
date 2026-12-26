const customerService = require('./customer.service');
const validateDetails = require('./details.validation');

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

        const detailsError = validateDetails({ firstName, lastName, email, phone, address });
        if (detailsError) {
            return res.status(400).json({ error: detailsError });
        }

        const profile = await customerService.updateProfile(req.user.userId, {
            username: String(username).trim(), email: String(email).trim(), firstName: String(firstName).trim(),
            lastName: String(lastName).trim(), phone: String(phone).trim(), address: String(address).trim()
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

        if (typeof newPassword !== 'string' || newPassword.length < 8 || !newPassword.trim()) {
            return res.status(400).json({
                error: 'New password must be at least 8 characters, not only spaces'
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
