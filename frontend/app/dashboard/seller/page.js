'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import RoleGuard from '@/components/RoleGuard';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function SellerDashboard() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, ordersRes] = await Promise.all([
        api.get('/api/seller/products'),
        api.get('/api/seller/orders'),
      ]);
      setProducts(productsRes.data.data);
      setOrders(ordersRes.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    try {
      await api.delete(`/api/products/${id}`);
      toast.success('Product deleted');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.put(`/api/seller/orders/${orderId}/status`, { status });
      toast.success('Order status updated');
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, orderStatus: status } : o)));
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update order status');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Seller dashboard</h1>
        <Link href="/dashboard/seller/products/new" className="btn-primary">
          + Add new product
        </Link>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setTab('products')}
          className={`px-4 py-2 text-sm font-medium ${tab === 'products' ? 'border-b-2 border-brand-600 text-brand-600' : 'text-gray-500'}`}
        >
          My products
        </button>
        <button
          onClick={() => setTab('orders')}
          className={`px-4 py-2 text-sm font-medium ${tab === 'orders' ? 'border-b-2 border-brand-600 text-brand-600' : 'text-gray-500'}`}
        >
          Orders
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="spinner text-brand-600" />
        </div>
      ) : tab === 'products' ? (
        products.length === 0 ? (
          <p className="text-gray-500">You haven&apos;t added any products yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-gray-500">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2">Category</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">Stock</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b border-gray-100">
                    <td className="py-3 font-medium text-gray-900">{product.name}</td>
                    <td className="py-3 text-gray-600">{product.category}</td>
                    <td className="py-3 text-gray-600">${product.price.toFixed(2)}</td>
                    <td className="py-3 text-gray-600">{product.stock}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/seller/products/${product._id}/edit`}
                          className="btn-secondary text-xs"
                        >
                          Edit
                        </Link>
                        <button onClick={() => handleDeleteProduct(product._id)} className="btn-danger text-xs">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : orders.length === 0 ? (
        <p className="text-gray-500">No orders for your products yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <div key={order._id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-gray-500">Order #{order._id.slice(-8)}</p>
                  <p className="text-xs text-gray-400">Customer: {order.customer?.name}</p>
                </div>
                <OrderStatusBadge status={order.orderStatus} />
              </div>
              <div className="mt-3 flex flex-col gap-1">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm text-gray-600">
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <span>${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                <select
                  className="input w-40"
                  value={order.orderStatus}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <span className="font-semibold text-gray-900">${order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SellerDashboardPage() {
  return (
    <RoleGuard allowedRoles={['seller']}>
      <SellerDashboard />
    </RoleGuard>
  );
}
