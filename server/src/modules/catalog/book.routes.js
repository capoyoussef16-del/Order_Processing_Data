const router = require('express').Router();
const controller = require('./book.controller');

router.get('/', controller.list);   // public: customers browse books
router.get('/:id', controller.getOne);

module.exports = router;

router.post('/', controller.create);   // TODO: add admin auth before merging
router.put('/:id', controller.update);   // TODO: add admin auth
router.delete('/:id', controller.remove);   // TODO: add admin auth
router.post('/', controller.create);      // TODO: add admin auth
router.put('/:id', controller.update);    // TODO: add admin auth