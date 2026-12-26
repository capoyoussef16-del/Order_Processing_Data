const router = require('express').Router();
const controller = require('./publisher.controller');
const requireAdmin = require('../../middleware/requireAdmin');

router.get('/', controller.list);                         // public for now
router.post('/', requireAdmin, controller.create);
router.put('/:id', requireAdmin, controller.update);
router.delete('/:id', requireAdmin, controller.remove);

module.exports = router;