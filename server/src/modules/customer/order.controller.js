
const orderService = require('./order.service');
const validateCard = require('./card.validation');

async function checkout(req, res) {
    try {
        const { paymentMethod, cardNumber, expiry } = req.body;

        if (!['cash', 'card'].includes(paymentMethod)) {
            return res.status(400).json({
                error: 'Payment method must be cash or card'
            });
        }

        if (paymentMethod === 'card') {
            const cardError = validateCard(cardNumber, expiry);
            if (cardError) return res.status(400).json({ error: cardError });
        }

        const result = await orderService.checkout(
            req.user.userId,
            paymentMethod
        );

        res.status(201).json(result);

    } catch (err) {
        if (
            err.message === 'Customer not found' ||
            err.message === 'Cart is empty'
        ) {
            return res.status(400).json({ error: err.message });
        }

        if (err.message.startsWith('Not enough stock')) {
            return res.status(400).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Checkout failed' });
    }
}


async function getOrders(req, res) {
    try {
        const orders = await orderService.getOrders(req.user.userId);
        res.json(orders);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve orders' });
    }
}

async function getOrderDetails(req, res) {
    try {
        const orderId = Number(req.params.orderId);

        if (!Number.isInteger(orderId) || orderId < 1) {
            return res.status(400).json({ error: 'Invalid order ID' });
        }

        const order = await orderService.getOrderDetails(
            req.user.userId,
            orderId
        );

        res.json(order);

    } catch (err) {
        if (err.message === 'Order not found') {
            return res.status(404).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Failed to retrieve order details' });
    }
}


module.exports = { checkout, getOrders, getOrderDetails };
