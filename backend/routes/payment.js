const express = require('express');
const Stripe = require('stripe');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/payment/create-checkout-session (Stripe, protected)
router.post('/create-checkout-session', protect, async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }
    if (order.isPaid) {
      return res.status(400).json({ success: false, message: 'Order has already been paid' });
    }

    const line_items = order.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name, images: item.image ? [item.image] : [] },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.qty,
    }));

    if (order.shippingPrice > 0) {
      line_items.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Shipping' },
          unit_amount: Math.round(order.shippingPrice * 100),
        },
        quantity: 1,
      });
    }

    if (order.tax > 0) {
      line_items.push({
        price_data: {
          currency: 'usd',
          product_data: { name: 'Tax' },
          unit_amount: Math.round(order.tax * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: req.user.email,
      line_items,
      metadata: { orderId: order._id.toString() },
      success_url: `${process.env.CLIENT_URL}/dashboard/customer?success=true`,
      cancel_url: `${process.env.CLIENT_URL}/checkout?canceled=true`,
    });

    return res.status(200).json({ success: true, data: { url: session.url }, message: 'Checkout session created' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server error creating checkout session' });
  }
});

// POST /api/payment/webhook (Stripe webhook, mark order as paid)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return res.status(400).send(`Webhook signature verification failed: ${error.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata && session.metadata.orderId;

    if (orderId) {
      try {
        const order = await Order.findById(orderId);
        if (order && !order.isPaid) {
          order.isPaid = true;
          order.paidAt = new Date();
          order.orderStatus = 'processing';
          order.paymentResult = {
            id: session.id,
            status: session.payment_status,
            update_time: new Date().toISOString(),
            email_address: session.customer_email || '',
          };
          await order.save();
        }
      } catch (error) {
        console.error('Error updating order from webhook:', error.message);
      }
    }
  }

  res.status(200).json({ received: true });
});

module.exports = router;
