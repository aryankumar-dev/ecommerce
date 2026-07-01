'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import StarRating from '@/components/StarRating';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/api/products/${id}`);
      setProduct(res.data.data);
    } catch (error) {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error('This product is out of stock');
      return;
    }
    addToCart(product, qty);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to leave a review');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/api/products/${id}/review`, reviewForm);
      toast.success('Review submitted successfully');
      setReviewForm({ rating: 5, comment: '' });
      fetchProduct();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="spinner text-brand-600" />
      </div>
    );
  }

  if (!product) {
    return <p className="py-20 text-center text-gray-500">Product not found.</p>;
  }

  const images = product.images && product.images.length > 0 ? product.images : [];

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
            {images.length > 0 ? (
              <Image src={images[activeImage]} alt={product.name} fill className="object-cover" unoptimized />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">No image</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {images.map((img, idx) => (
                <button
                  key={img + idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border-2 ${
                    idx === activeImage ? 'border-brand-600' : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" unoptimized />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">{product.category}</p>
            <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
            <div className="mt-1">
              <StarRating rating={product.rating} numReviews={product.numReviews} size="lg" />
            </div>
          </div>

          <p className="text-3xl font-bold text-gray-900">${product.price.toFixed(2)}</p>

          <p className="text-gray-600">{product.description}</p>

          <p className="text-sm text-gray-500">
            Sold by <span className="font-medium">{product.seller?.name}</span>
          </p>

          <p className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Quantity</label>
              <select
                className="input w-24"
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
              >
                {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button onClick={handleAddToCart} className="btn-primary w-full sm:w-auto" disabled={product.stock <= 0}>
            Add to cart
          </button>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Reviews ({product.numReviews})</h2>

        {product.reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet. Be the first to review this product.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {product.reviews.map((review) => (
              <div key={review._id} className="card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{review.name}</span>
                  <StarRating rating={review.rating} />
                </div>
                {review.comment && <p className="mt-2 text-sm text-gray-600">{review.comment}</p>}
              </div>
            ))}
          </div>
        )}

        {user && (
          <form onSubmit={handleReviewSubmit} className="card flex flex-col gap-3 p-4">
            <h3 className="font-medium text-gray-900">Write a review</h3>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Rating</label>
              <select
                className="input w-32"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Comment</label>
              <textarea
                className="input"
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={submittingReview}>
              {submittingReview ? <span className="spinner" /> : 'Submit review'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
