const router = require('express').Router();
const controller = require('./admin.controller');
const requireAdmin = require('../../middleware/requireAdmin');

router.get('/', requireAdmin, controller.list);
router.post('/', requireAdmin, controller.create);

module.exports = router;
