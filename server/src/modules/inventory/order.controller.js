const service = require('./order.service');

exports.list = async (req, res) => {
  try {
    res.json({ items: await service.listOrders() });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not load orders' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const order = await service.getOrder(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not load order' });
  }
};

exports.receive = async (req, res) => {
  try {
    const result = await service.receiveOrder(req.params.id);
    if (result === 'not_found') return res.status(404).json({ error: 'Order not found' });
    if (result === 'already_received') return res.status(409).json({ error: 'Order already received' });
    res.json(await service.getOrder(req.params.id));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not receive order' });
  }
};