'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import RoleGuard from '@/components/RoleGuard';

function AdminDashboard() {
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, productsRes, ordersRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/users'),
        api.get('/api/admin/products'),
        api.get('/api/admin/orders'),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
      setProducts(productsRes.data.data);
      setOrders(ordersRes.data.data);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleToggleActive = async (userId, isActive) => {
    try {
      await api.put(`/api/admin/users/${userId}`, { isActive: !isActive });
      toast.success('User updated');
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isActive: !isActive } : u)));
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update user');
    }
  };

  const statCards = stats
    ? [
        { label: 'Total revenue', value: `$${stats.totalRevenue.toFixed(2)}` },
        { label: 'Total orders', value: stats.totalOrders },
        { label: 'Total users', value: stats.totalUsers },
        { label: 'Total products', value: stats.totalProducts },
      ]
    : [];

  const tabs = [
    { key: 'stats', label: 'Overview' },
    { key: 'users', label: 'Users' },
    { key: 'products', label: 'Products' },
    { key: 'orders', label: 'Orders' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin dashboard</h1>

      <div className="flex gap-2 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium ${tab === t.key ? 'border-b-2 border-brand-600 text-brand-600' : 'text-gray-500'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="spinner text-brand-600" />
        </div>
      ) : tab === 'stats' ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.label} className="card p-4">
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          ))}
        </div>
      ) : tab === 'users' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 text-gray-500">
              <tr>
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-gray-100">
                  <td className="py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="py-3 text-gray-600">{u.email}</td>
                  <td className="py-3 capitalize text-gray-600">{u.role}</td>
                  <td className="py-3">
                    <span className={`rounded-full px-2 py-1 text-xs ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleToggleActive(u._id, u.isActive)} className="btn-secondary text-xs">
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'products' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 text-gray-500">
              <tr>
                <th className="py-2">Name</th>
                <th className="py-2">Seller</th>
                <th className="py-2">Category</th>
                <th className="py-2">Price</th>
                <th className="py-2">Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-b border-gray-100">
                  <td className="py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="py-3 text-gray-600">{p.seller?.name}</td>
                  <td className="py-3 text-gray-600">{p.category}</td>
                  <td className="py-3 text-gray-600">${p.price.toFixed(2)}</td>
                  <td className="py-3 text-gray-600">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-sm text-gray-500">{order.isPaid ? 'Paid' : 'Payment pending'}</span>
                <span className="font-semibold text-gray-900">${order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RoleGuard allowedRoles={['admin']}>
      <AdminDashboard />
    </RoleGuard>
  );
}
