const cartService = require('./cart.service');

async function getCart(req, res) {
    try {
        const cart = await cartService.getCart(req.user.userId);
        res.json(cart);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve cart' });
    }
}

async function addToCart(req, res) {
    try {
        const { bookId, quantity } = req.body;

        if (!bookId || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                error: 'A valid book ID and quantity are required'
            });
        }

        const result = await cartService.addToCart(
            req.user.userId,
            bookId,
            quantity
        );

        res.status(201).json(result);

    } catch (err) {
        if (err.message === 'Customer not found' ||
            err.message === 'Book not found') {
            return res.status(404).json({ error: err.message });
        }

        if (err.message === 'Not enough stock available') {
            return res.status(400).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Failed to add book to cart' });
    }
}

async function updateCartItem(req, res) {
    try {
        const { quantity } = req.body;
        const bookId = Number(req.params.bookId);

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                error: 'Quantity must be a positive integer'
            });
        }

        const result = await cartService.updateCartItem(
            req.user.userId,
            bookId,
            quantity
        );

        res.json(result);

    } catch (err) {
        if (err.message === 'Cart item not found') {
            return res.status(404).json({ error: err.message });
        }

        if (err.message === 'Not enough stock available') {
            return res.status(400).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Failed to update cart item' });
    }
}

async function removeCartItem(req, res) {
    try {
        const bookId = Number(req.params.bookId);

        const result = await cartService.removeCartItem(
            req.user.userId,
            bookId
        );

        res.json(result);

    } catch (err) {
        if (err.message === 'Cart item not found') {
            return res.status(404).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Failed to remove cart item' });
    }
}

async function clearCart(req, res) {
    try {
        const result = await cartService.clearCart(req.user.userId);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to clear cart' });
    }
}

module.exports = {getCart,addToCart,updateCartItem,removeCartItem,clearCart};