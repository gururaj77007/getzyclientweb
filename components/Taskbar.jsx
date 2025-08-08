'use client';

import { useState } from 'react';
import { useAuth } from '../app/context/AuthContext';
import Image from 'next/image';
import Link from 'next/link';

export default function Taskbar() {
  const { user, logout,    userRole, } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [showLoginTypeMenu, setShowLoginTypeMenu] = useState(false);

  const toggleProfileMenu = () => setShowMenu((prev) => !prev);
  const toggleLoginMenu = () => setShowLoginTypeMenu((prev) => !prev);

  const isSeller =     userRole === 'seller';

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 py-3 w-full max-w-7xl mx-auto">
        {/* Left: Country selector */}
        <div className="flex items-center flex-1">
          <select className="border rounded px-2 py-1 text-sm">
            <option value="IN">🇮🇳 India</option>
            <option value="US">🇺🇸 USA</option>
            <option value="UK">🇬🇧 UK</option>
          </select>
        </div>

        {/* Center: GETZY */}
        <div className="flex-1 flex justify-center">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-black">GETZY</span>
          </Link>
        </div>

        {/* Right: Profile/Login/Dropdown */}
        <div className="flex items-center justify-end flex-1 relative">
          {user ? (
            <div className="relative">
              <button
                onClick={toggleProfileMenu}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200"
              >
                <Image
                  src={user.photoURL || '/default-user.png'}
                  alt="User"
                  width={30}
                  height={30}
                  className="rounded-full"
                />
                <span className="text-sm font-medium">
                  {user.name || 'Account'}
                </span>
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white/90 backdrop-blur-md border rounded-md shadow z-50 overflow-hidden">
                  {isSeller ? (
                    <>
                      <Link
                        href="/seller/dashboard"
                        className="block px-4 py-2 text-sm hover:bg-gray-100"
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/profile"
                        className="block px-4 py-2 text-sm hover:bg-gray-100"
                      >
                        Profile
                      </Link>
                      <Link
                        href="/orders"
                        className="block px-4 py-2 text-sm hover:bg-gray-100"
                      >
                        My Orders
                      </Link>
                      <button
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={toggleLoginMenu}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Login / Sign up
              </button>

              {showLoginTypeMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md border rounded-md shadow z-50">
                  <Link
                    href="/login-seller"
                    className="block px-4 py-3 text-sm hover:bg-gray-100"
                  >
                    Login as Seller
                  </Link>
                  <Link
                    href="/login"
                    className="block px-4 py-3 text-sm hover:bg-gray-100"
                  >
                    Login as Buyer
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
