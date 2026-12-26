const router = require('express').Router();
const cartController = require('./cart.controller');
const authenticate = require('./auth.middleware');

router.get('/', authenticate, cartController.getCart);
router.post('/items', authenticate, cartController.addToCart);
router.put('/items/:bookId', authenticate, cartController.updateCartItem);
router.delete('/items/:bookId', authenticate, cartController.removeCartItem);
router.delete('/', authenticate, cartController.clearCart);

module.exports = router;