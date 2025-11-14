'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import LoginButton from './LoginButton';

interface LayoutProps {
  readonly children: React.ReactNode;
}

export default function Layout({ children }: Readonly<LayoutProps>) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center space-x-8">
                <div className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gray-300 rounded animate-pulse"></div>
                  <div className="w-24 h-6 bg-gray-300 rounded animate-pulse"></div>
                </div>
                <div className="hidden md:flex space-x-6">
                  <div className="w-16 h-6 bg-gray-300 rounded animate-pulse"></div>
                  <div className="w-16 h-6 bg-gray-300 rounded animate-pulse"></div>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-20 h-9 bg-gray-300 rounded-md animate-pulse"></div>
              </div>
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                <ShieldIcon className="w-6 h-6 text-blue-600" />
                <span>SecureApp</span>
              </Link>
              <div className="hidden md:flex space-x-6">
                <Link href="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors">
                  Home
                </Link>
                <Link href="/profile" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors">
                  Profile
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <LoginButton />
            </div>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}

function ShieldIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}