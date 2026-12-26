const router = require('express').Router();
const authenticate = require('../customer/auth.middleware');
const controller = require('./report.controller');

const requireAdmin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' });

router.use(authenticate, requireAdmin);

router.get('/sales', controller.sales);
router.get('/top-customers', controller.topCustomers);
router.get('/top-books', controller.topBooks);
router.get('/replenishments', controller.replenishments);
router.get('/pending-publisher-orders', controller.pendingOrders);

module.exports = router;
