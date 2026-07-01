'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import CartItem from '@/components/CartItem';

export default function CartPage() {
  const { items, cartTotal, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="text-gray-500">Browse our products and add something you like.</p>
        <Link href="/products" className="btn-primary">
          Shop products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="card flex-1 p-4">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Your cart</h1>
          <button onClick={clearCart} className="text-sm font-medium text-red-600 hover:text-red-700">
            Clear cart
          </button>
        </div>
        {items.map((item) => (
          <CartItem key={item.product} item={item} />
        ))}
      </div>

      <div className="card flex h-fit w-full flex-col gap-4 p-6 lg:w-80">
        <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span>${cartTotal.toFixed(2)}</span>
        </div>
        <p className="text-xs text-gray-500">Tax and shipping are calculated at checkout.</p>
        <Link href="/checkout" className="btn-primary w-full text-center">
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
