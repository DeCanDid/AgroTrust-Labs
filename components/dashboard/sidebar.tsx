'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  ShoppingCart,
  Sprout,
  DollarSign,
  AlertCircle,
  Users,
  LogOut,
  Leaf,
  Menu,
  X,
} from 'lucide-react';
import { signOut } from 'next-auth/react';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

const menuItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['farmer', 'buyer', 'admin'] },
  { label: 'My Transactions', href: '/dashboard/transactions', icon: ShoppingCart, roles: ['farmer', 'buyer'] },
  { label: 'Browse Products', href: '/dashboard/browse', icon: Sprout, roles: ['buyer'] },
  { label: 'My Products', href: '/dashboard/products', icon: Sprout, roles: ['farmer'] },
  { label: 'Payments', href: '/dashboard/payments', icon: DollarSign, roles: ['farmer', 'buyer', 'admin'] },
  { label: 'Disputes', href: '/dashboard/disputes', icon: AlertCircle, roles: ['farmer', 'buyer', 'admin'] },
  { label: 'Users', href: '/dashboard/users', icon: Users, roles: ['admin'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || 'farmer';
  const [isOpen, setIsOpen] = useState(true);

  const visibleItems = menuItems.filter((item) => item.roles.includes(userRole));

  const handleLogout = async () => {
    setIsOpen(false);
    await new Promise(resolve => setTimeout(resolve, 300));
    await signOut({ redirect: true, redirectUrl: '/auth/login' });
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="hidden max-md:fixed max-md:top-4 max-md:left-4 max-md:z-50 max-md:p-2 max-md:bg-sidebar max-md:rounded-lg max-md:border max-md:border-sidebar-border"
        aria-label="Toggle menu"
      >
        {isOpen ? (
          <X className="w-5 h-5 text-sidebar-foreground" />
        ) : (
          <Menu className="w-5 h-5 text-sidebar-foreground" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="hidden max-md:fixed max-md:inset-0 max-md:bg-black/50 max-md:z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out",
        "max-md:fixed max-md:left-0 max-md:top-0 max-md:z-40 max-md:w-64",
        isOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full",
        "w-64"
      )}>
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <Leaf className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <span className="font-bold text-sidebar-foreground text-lg">AgroTrust</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/20'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-sidebar-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent/20 transition-colors text-sm font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
