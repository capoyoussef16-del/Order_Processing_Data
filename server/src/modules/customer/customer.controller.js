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
        const { firstName, lastName, phone, address } = req.body;

        if (!firstName || !lastName) {
            return res.status(400).json({
                error: 'First name and last name are required'
            });
        }

        const profile = await customerService.updateProfile(
            req.user.userId,
            firstName,
            lastName,
            phone,
            address
        );

        res.json({
            message: 'Profile updated successfully',
            profile
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update profile' });
    }
}

module.exports = { getProfile, updateProfile };