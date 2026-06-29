'use client';

import { useSession } from 'next-auth/react';
import { Bell, User } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Header() {
  const { data: session } = useSession();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications?unread=true');
        const data = await res.json();
        setUnreadCount(data.unreadCount || 0);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
      <h1 className="text-xl font-semibold text-foreground">
        Welcome, {session?.user?.name}
      </h1>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Link href="/dashboard/notifications" className="relative">
          <Button variant="ghost" size="icon" className="text-foreground hover:bg-secondary">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-destructive-foreground rounded-full text-xs flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>
        </Link>

        {/* Profile */}
        <Link href="/dashboard/profile">
          <Button variant="ghost" size="icon" className="text-foreground hover:bg-secondary">
            <User className="w-5 h-5" />
          </Button>
        </Link>
      </div>
    </header>
  );
}
