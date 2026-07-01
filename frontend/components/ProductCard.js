'use client';

import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import StarRating from './StarRating';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock <= 0) {
      toast.error('This product is out of stock');
      return;
    }
    addToCart(product, 1);
  };

  const image = product.images && product.images[0] ? product.images[0] : '/placeholder.png';

  return (
    <Link href={`/products/${product._id}`} className="card group flex flex-col overflow-hidden">
      <div className="relative aspect-square w-full bg-gray-100">
        {product.images && product.images[0] ? (
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">No image</div>
        )}
        {product.stock <= 0 && (
          <span className="absolute left-2 top-2 rounded bg-red-600 px-2 py-1 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-1 font-medium text-gray-900">{product.name}</h3>
        <p className="text-xs text-gray-500">{product.category}</p>
        <StarRating rating={product.rating} numReviews={product.numReviews} />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-semibold text-gray-900">${product.price.toFixed(2)}</span>
          <button onClick={handleAddToCart} className="btn-primary text-xs" disabled={product.stock <= 0}>
            Add to cart
          </button>
        </div>
      </div>
    </Link>
  );
}
