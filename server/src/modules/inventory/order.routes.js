const router = require('express').Router();
const controller = require('./order.controller');

router.get('/', controller.list);      // todo: add admin auth
router.get('/:id', controller.getOne); // todo: add admin auth
router.post('/:id/receive', controller.receive); // todo: add admin auth
module.exports = router;