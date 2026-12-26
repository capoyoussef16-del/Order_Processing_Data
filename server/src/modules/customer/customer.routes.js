const router = require('express').Router();
const controller = require('./customer.controller');
const authenticate = require('./auth.middleware');

router.get('/profile', authenticate, controller.getProfile);
router.put('/profile', authenticate, controller.updateProfile);

module.exports = router;