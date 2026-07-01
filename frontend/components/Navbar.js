'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pathname = usePathname();

  const dashboardLink =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'seller'
      ? '/dashboard/seller'
      : '/dashboard/customer';

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const navLinkClass = (href) =>
    `text-sm font-medium ${isActive(href) ? 'text-brand-600 font-semibold' : 'text-gray-600 hover:text-brand-600'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-600">
          ShopEase
        </Link>

        <div className="hidden flex-1 items-center gap-6 sm:flex">
          <Link href="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link href="/products" className={navLinkClass('/products')}>
            Products
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="text-gray-700 hover:text-brand-600 sm:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileNavOpen}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileNavOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <Link href="/cart" className={`relative ${isActive('/cart') ? 'text-brand-600' : 'text-gray-700 hover:text-brand-600'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-xs text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                {user.name}
                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs capitalize text-gray-500">{user.role}</span>
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    href={dashboardLink}
                    onClick={() => setMenuOpen(false)}
                    className={`block px-4 py-2 text-sm hover:bg-gray-100 ${
                      isActive(dashboardLink) ? 'font-semibold text-brand-600' : 'text-gray-700'
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className={`block px-4 py-2 text-sm hover:bg-gray-100 ${
                      isActive('/profile') ? 'font-semibold text-brand-600' : 'text-gray-700'
                    }`}
                  >
                    My profile
                  </Link>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/login" className="btn-secondary text-sm">
                Login
              </Link>
              <Link href="/auth/register" className="btn-primary text-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>

      {mobileNavOpen && (
        <div className="flex flex-col gap-1 border-t border-gray-200 px-4 py-3 sm:hidden">
          <Link href="/" onClick={() => setMobileNavOpen(false)} className={`py-2 ${navLinkClass('/')}`}>
            Home
          </Link>
          <Link href="/products" onClick={() => setMobileNavOpen(false)} className={`py-2 ${navLinkClass('/products')}`}>
            Products
          </Link>
        </div>
      )}
    </header>
  );
}
