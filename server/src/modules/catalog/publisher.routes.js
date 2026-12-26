// publisher.routes.js
const requireAdmin = require('../../middleware/requireAdmin');
const router = require('express').Router();
const controller = require('./publisher.controller');

router.get('/', controller.list); 
router.post('/', requireAdmin, controller.create);
router.post('/', controller.create);      
router.post('/', requireAdmin, controller.create);
router.put('/:id', controller.update);   
router.post('/', requireAdmin, controller.create);
router.delete('/:id', controller.remove);   
module.exports = router;
