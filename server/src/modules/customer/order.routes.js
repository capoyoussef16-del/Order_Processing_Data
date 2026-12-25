const router = require('express').Router();
const orderController = require('./order.controller');
const authenticate = require('./auth.middleware');

router.post('/checkout', authenticate, orderController.checkout);
router.get('/', authenticate, orderController.getOrders);
router.get('/:orderId', authenticate, orderController.getOrderDetails);

module.exports = router;