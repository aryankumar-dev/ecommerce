'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import RoleGuard from '@/components/RoleGuard';

const CATEGORIES = ['Electronics', 'Clothing', 'Home', 'Books', 'Toys', 'Beauty', 'Sports', 'Other'];

function EditProductForm() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/api/products/${id}`);
        const product = res.data.data;
        setForm({
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          stock: product.stock,
          images: product.images.join(', '),
          isActive: product.isActive,
        });
      } catch (error) {
        toast.error('Failed to load product');
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [id]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name) nextErrors.name = 'Name is required';
    if (!form.description) nextErrors.description = 'Description is required';
    if (!form.price || Number(form.price) <= 0) nextErrors.price = 'Enter a valid price';
    if (form.stock === '' || Number(form.stock) < 0) nextErrors.stock = 'Enter a valid stock quantity';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const images = form.images
        .split(',')
        .map((url) => url.trim())
        .filter(Boolean);

      await api.put(`/api/products/${id}`, {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        stock: Number(form.stock),
        images,
        isActive: form.isActive,
      });

      toast.success('Product updated successfully');
      router.push('/dashboard/seller');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-20">
        <div className="spinner text-brand-600" />
      </div>
    );
  }

  if (!form) {
    return <p className="py-20 text-center text-gray-500">Product not found.</p>;
  }

  return (
    <div className="mx-auto max-w-xl flex-col gap-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Edit product</h1>

      <form onSubmit={handleSubmit} className="card flex flex-col gap-4 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Product name</label>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            className="input"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Price ($)</label>
            <input
              type="number"
              step="0.01"
              className="input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Stock quantity</label>
            <input
              type="number"
              className="input"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
            {errors.stock && <p className="mt-1 text-xs text-red-600">{errors.stock}</p>}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Image URLs (comma-separated)</label>
          <input className="input" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Active (visible to customers)
        </label>

        <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Save changes'}
        </button>
      </form>
    </div>
  );
}

export default function EditProductPage() {
  return (
    <RoleGuard allowedRoles={['seller']}>
      <EditProductForm />
    </RoleGuard>
  );
}
