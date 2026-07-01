'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';

function CheckoutForm() {
  const { items, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const tax = Math.round(cartTotal * 0.08 * 100) / 100;
  const shippingPrice = cartTotal >= 100 ? 0 : 10;
  const total = Math.round((cartTotal + tax + shippingPrice) * 100) / 100;

  const NAME_REGEX = /^[A-Za-z\s'-]+$/;
  const POSTAL_CODE_REGEX = /^[A-Za-z0-9\s-]{3,10}$/;
  const PHONE_REGEX = /^[+]?[0-9\s()-]{7,15}$/;

  const validate = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required';
    else if (form.fullName.trim().length < 2) nextErrors.fullName = 'Full name is too short';
    else if (!NAME_REGEX.test(form.fullName.trim())) nextErrors.fullName = 'Full name can only contain letters';

    if (!form.street.trim()) nextErrors.street = 'Street address is required';
    else if (form.street.trim().length < 3) nextErrors.street = 'Street address is too short';

    if (!form.city.trim()) nextErrors.city = 'City is required';
    else if (!NAME_REGEX.test(form.city.trim())) nextErrors.city = 'City can only contain letters';

    if (form.state.trim() && !NAME_REGEX.test(form.state.trim())) {
      nextErrors.state = 'State can only contain letters';
    }

    if (!form.postalCode.trim()) nextErrors.postalCode = 'Postal code is required';
    else if (!POSTAL_CODE_REGEX.test(form.postalCode.trim())) nextErrors.postalCode = 'Enter a valid postal code';

    if (!form.country.trim()) nextErrors.country = 'Country is required';
    else if (!NAME_REGEX.test(form.country.trim())) nextErrors.country = 'Country can only contain letters';

    if (form.phone.trim() && !PHONE_REGEX.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid phone number';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (!validate()) return;

    setLoading(true);
    try {
      const shippingAddress = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim()])
      );
      const orderRes = await api.post('/api/orders', {
        items: items.map((item) => ({ product: item.product, qty: item.qty })),
        shippingAddress,
      });
      const order = orderRes.data.data;

      const sessionRes = await api.post('/api/payment/create-checkout-session', { orderId: order._id });
      clearCart();
      window.location.href = sessionRes.data.data.url;
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Checkout failed');
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="card col-span-2 flex flex-col gap-4 p-6">
        <h1 className="text-xl font-bold text-gray-900">Shipping details</h1>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Full name</label>
          <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Street address</label>
          <input className="input" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
          {errors.street && <p className="mt-1 text-xs text-red-600">{errors.street}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">City</label>
            <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">State</label>
            <input className="input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Postal code</label>
            <input className="input" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
            {errors.postalCode && <p className="mt-1 text-xs text-red-600">{errors.postalCode}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Country</label>
            <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country}</p>}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Phone</label>
          <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>

        <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Pay with Stripe'}
        </button>
      </form>

      <div className="card flex h-fit flex-col gap-3 p-6">
        <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>
        {items.map((item) => (
          <div key={item.product} className="flex justify-between text-sm text-gray-600">
            <span>
              {item.name} × {item.qty}
            </span>
            <span>${(item.price * item.qty).toFixed(2)}</span>
          </div>
        ))}
        <hr />
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span>${cartTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Tax</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Shipping</span>
          <span>{shippingPrice === 0 ? 'Free' : `$${shippingPrice.toFixed(2)}`}</span>
        </div>
        <hr />
        <div className="flex justify-between text-base font-semibold text-gray-900">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutForm />
    </ProtectedRoute>
  );
}
