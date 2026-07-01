'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import ProductCard from '@/components/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/api/products', { params: { limit: 8 } });
        setProducts(res.data.data.products);
      } catch (error) {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 px-8 py-16 text-white sm:px-16">
        <h1 className="max-w-xl text-3xl font-bold sm:text-4xl">Shop everything you need, all in one place</h1>
        <p className="mt-3 max-w-lg text-brand-50">
          Discover great deals from independent sellers across every category.
        </p>
        <Link href="/products" className="mt-6 inline-block rounded-md bg-white px-5 py-2.5 font-medium text-brand-700 hover:bg-brand-50">
          Shop now
        </Link>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Featured products</h2>
          <Link href="/products" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="spinner text-brand-600" />
          </div>
        ) : products.length === 0 ? (
          <p className="text-gray-500">No products available yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
