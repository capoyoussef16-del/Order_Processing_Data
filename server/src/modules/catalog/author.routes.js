// author.routes.js
const router = require('express').Router();
const controller = require('./author.controller');

router.get('/', controller.list);
router.post('/', controller.create);   // TODO: add admin auth
router.put('/:id', controller.update);      // TODO: add admin auth
router.delete('/:id', controller.remove);   // TODO: add admin auth
module.exports = router;
