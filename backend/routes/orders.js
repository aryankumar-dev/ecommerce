const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

const TAX_RATE = 0.08;
const SHIPPING_PRICE = 10;
const FREE_SHIPPING_THRESHOLD = 100;

// POST /api/orders (customer, protected)
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
    }
    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required' });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.qty) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || '',
        price: product.price,
        qty: item.qty,
        seller: product.seller,
      });

      subtotal += product.price * item.qty;

      product.stock -= item.qty;
      await product.save();
    }

    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const shippingPrice = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;
    const totalPrice = Math.round((subtotal + tax + shippingPrice) * 100) / 100;

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      shippingAddress,
      subtotal,
      tax,
      shippingPrice,
      totalPrice,
    });

    return res.status(201).json({ success: true, data: order, message: 'Order created successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error creating order' });
  }
});

// GET /api/orders/my (customer, own orders)
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders, message: 'Orders fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching orders' });
  }
});

// GET /api/orders/:id (protected)
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name email');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const isOwner = order.customer._id.toString() === req.user._id.toString();
    const isSellerOfItem = order.items.some((item) => item.seller.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isSellerOfItem && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    return res.status(200).json({ success: true, data: order, message: 'Order fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching order' });
  }
});

module.exports = router;
