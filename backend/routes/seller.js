const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, isSeller } = require('../middleware/auth');

const router = express.Router();

router.use(protect, isSeller);

// GET /api/seller/products (seller's own products)
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: products, message: 'Products fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching products' });
  }
});

// GET /api/seller/orders (orders containing seller's products)
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders, message: 'Orders fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching orders' });
  }
});

// PUT /api/seller/orders/:id/status (seller updates order status)
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const sellsInOrder = order.items.some((item) => item.seller.toString() === req.user._id.toString());
    if (!sellsInOrder) {
      return res.status(403).json({ success: false, message: 'You have no products in this order' });
    }

    order.orderStatus = status;
    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }

    const updated = await order.save();
    return res.status(200).json({ success: true, data: updated, message: 'Order status updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error updating order status' });
  }
});

module.exports = router;
