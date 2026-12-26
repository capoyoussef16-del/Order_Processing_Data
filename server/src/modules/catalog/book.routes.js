const router = require('express').Router();
const controller = require('./book.controller');
const requireAdmin = require('../../middleware/requireAdmin');

router.get('/', controller.list);        // public: customers browse
router.get('/:id', controller.getOne);   // public
router.post('/', requireAdmin, controller.create);
router.put('/:id', requireAdmin, controller.update);
router.delete('/:id', requireAdmin, controller.remove);

module.exports = router;