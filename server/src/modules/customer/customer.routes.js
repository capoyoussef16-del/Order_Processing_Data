const router = require('express').Router();
const controller = require('./customer.controller');
const authenticate = require('./auth.middleware');

router.get('/profile', authenticate, controller.getProfile);
router.put('/profile', authenticate, controller.updateProfile);
router.put('/profile/password', authenticate, controller.changePassword);

module.exports = router;