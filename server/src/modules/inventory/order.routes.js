const router = require('express').Router();
const controller = require('./order.controller');
const requireAdmin = require('../../middleware/requireAdmin');

router.get('/', requireAdmin, controller.list);
router.get('/:id', requireAdmin, controller.getOne);
router.post('/:id/receive', requireAdmin, controller.receive);

module.exports = router;
