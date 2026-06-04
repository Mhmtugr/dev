'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { LogOut, Menu, BarChart3 } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: LayoutProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const isAuthPage = pathname.startsWith('/auth');

  if (isAuthPage) {
    return (
      <html lang="en">
        <head>
          <title>EKOS R&D System</title>
        </head>
        <body className="bg-gradient-to-br from-slate-900 to-slate-800">
          {children}
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <head>
        <title>EKOS R&D System - Project Management</title>
      </head>
      <body className="bg-slate-50">
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="w-64 bg-white border-r border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h1 className="text-xl font-bold text-slate-900">EKOS</h1>
              <p className="text-sm text-slate-600 mt-1">R&D Project System</p>
            </div>

            <nav className="p-4 space-y-2">
              <NavLink
                href="/dashboard"
                label="Dashboard"
                icon={<BarChart3 className="w-5 h-5" />}
                active={pathname === '/dashboard'}
              />
              <NavLink
                href="/projects"
                label="Projects"
                icon={<Menu className="w-5 h-5" />}
                active={pathname.startsWith('/projects')}
              />
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 bg-white w-64">
              <div className="space-y-3">
                <div className="text-sm">
                  <p className="font-medium text-slate-900">{user?.fullName}</p>
                  <p className="text-xs text-slate-600">{user?.role}</p>
                </div>
                <button
                  onClick={() => {
                    logout();
                    window.location.href = '/auth/login';
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            <div className="bg-white border-b border-slate-200 p-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {getPageTitle(pathname)}
              </h2>
            </div>
            <div className="p-6">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}

function NavLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-2 rounded-md transition ${
        active
          ? 'bg-blue-50 text-blue-600 font-medium'
          : 'text-slate-600 hover:bg-slate-50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname.startsWith('/projects')) return 'Projects';
  return 'EKOS R&D System';
}
