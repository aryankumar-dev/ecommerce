const express = require('express');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const allowedRoles = ['customer', 'seller'];
    const finalRole = allowedRoles.includes(role) ? role : 'customer';

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({ name, email, password, role: finalRole, address });
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      data: { user: user.toSafeObject(), token },
      message: 'Registration successful',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      data: { user: user.toSafeObject(), token },
      message: 'Login successful',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error during login' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  return res.status(200).json({ success: true, data: req.user.toSafeObject(), message: 'User fetched successfully' });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, address, avatar, password, currentPassword } = req.body;

    if (name) req.user.name = name;
    if (address) req.user.address = address;
    if (avatar !== undefined) req.user.avatar = avatar;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      }

      const userWithPassword = await User.findById(req.user._id).select('+password');
      const isMatch = currentPassword && (await userWithPassword.matchPassword(currentPassword));
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect' });
      }

      req.user.password = password;
    }

    const updatedUser = await req.user.save();

    return res.status(200).json({
      success: true,
      data: updatedUser.toSafeObject(),
      message: 'Profile updated successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error updating profile' });
  }
});

module.exports = router;
