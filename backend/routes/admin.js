const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(protect, isAdmin);

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: users, message: 'Users fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching users' });
  }
});

// PUT /api/admin/users/:id (toggle isActive)
router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (typeof req.body.isActive === 'boolean') {
      user.isActive = req.body.isActive;
    } else {
      user.isActive = !user.isActive;
    }

    await user.save();
    return res.status(200).json({ success: true, data: user.toSafeObject(), message: 'User updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error updating user' });
  }
});

// GET /api/admin/products
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().populate('seller', 'name email').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: products, message: 'Products fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching products' });
  }
});

// GET /api/admin/orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find().populate('customer', 'name email').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: orders, message: 'Orders fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching orders' });
  }
});

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.find({ isPaid: true }, 'totalPrice'),
    ]);

    const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

    return res.status(200).json({
      success: true,
      data: { totalRevenue, totalOrders, totalUsers, totalProducts },
      message: 'Stats fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching stats' });
  }
});

module.exports = router;
