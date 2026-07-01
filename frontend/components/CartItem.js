'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function CartItem({ item }) {
  const { updateQty, removeFromCart } = useCart();

  return (
    <div className="flex flex-col gap-4 border-b border-gray-200 py-4 last:border-0 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
          {item.image ? (
            <Image src={item.image} alt={item.name} fill className="object-cover" unoptimized />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-gray-400">No image</div>
          )}
        </div>

        <div className="flex-1">
          <Link href={`/products/${item.product}`} className="font-medium text-gray-900 hover:text-brand-600">
            {item.name}
          </Link>
          <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center gap-2">
          <button
            className="h-8 w-8 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100"
            onClick={() => updateQty(item.product, item.qty - 1)}
            disabled={item.qty <= 1}
          >
            -
          </button>
          <span className="w-8 text-center text-sm">{item.qty}</span>
          <button
            className="h-8 w-8 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100"
            onClick={() => updateQty(item.product, item.qty + 1)}
            disabled={item.stock ? item.qty >= item.stock : false}
          >
            +
          </button>
        </div>

        <div className="w-20 text-right font-medium text-gray-900">
          ${(item.price * item.qty).toFixed(2)}
        </div>

        <button
          onClick={() => removeFromCart(item.product)}
          className="text-sm font-medium text-red-600 hover:text-red-700"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
