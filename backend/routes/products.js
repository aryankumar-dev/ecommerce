const express = require('express');
const Product = require('../models/Product');
const { protect, isSeller } = require('../middleware/auth');

const router = express.Router();

// GET /api/products (public, search + category filter + pagination)
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 12, 1);
    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: 'i' };
    }

    const [products, total] = await Promise.all([
      Product.find(filter).populate('seller', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        products,
        page,
        pages: Math.ceil(total / limit) || 1,
        total,
      },
      message: 'Products fetched successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching products' });
  }
});

// GET /api/products/:id (public)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name email');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.status(200).json({ success: true, data: product, message: 'Product fetched successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error fetching product' });
  }
});

// POST /api/products (seller only)
router.post('/', protect, isSeller, async (req, res) => {
  try {
    const { name, description, price, category, images, stock } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ success: false, message: 'Name, description, price and category are required' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      images: images || [],
      stock: stock || 0,
      seller: req.user._id,
    });

    return res.status(201).json({ success: true, data: product, message: 'Product created successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error creating product' });
  }
});

// PUT /api/products/:id (seller only, own products)
router.put('/:id', protect, isSeller, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own products' });
    }

    const { name, description, price, category, images, stock, isActive } = req.body;
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (images !== undefined) product.images = images;
    if (stock !== undefined) product.stock = stock;
    if (isActive !== undefined) product.isActive = isActive;

    const updated = await product.save();
    return res.status(200).json({ success: true, data: updated, message: 'Product updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error updating product' });
  }
});

// DELETE /api/products/:id (seller only, own products)
router.delete('/:id', protect, isSeller, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete your own products' });
    }

    await product.deleteOne();
    return res.status(200).json({ success: true, data: null, message: 'Product deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error deleting product' });
  }
});

// POST /api/products/:id/review (customer, protected)
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating) {
      return res.status(400).json({ success: false, message: 'Rating is required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const alreadyReviewed = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment: comment || '',
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;

    await product.save();

    return res.status(201).json({ success: true, data: product, message: 'Review added successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error adding review' });
  }
});

module.exports = router;
