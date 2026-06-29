'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckCircle2 } from 'lucide-react';
import useSWR from 'swr';
import { useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function NotificationsPage() {
  const { data, isLoading, mutate } = useSWR('/api/notifications', fetcher);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMarking, setIsMarking] = useState(false);

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const handleMarkAsRead = async (id: string) => {
    setSelectedIds([...selectedIds, id]);
  };

  const handleMarkAllAsRead = async () => {
    if (selectedIds.length === 0) {
      toast.info('No unread notifications');
      return;
    }

    setIsMarking(true);

    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: selectedIds }),
      });

      if (!res.ok) {
        toast.error('Failed to mark as read');
        return;
      }

      toast.success('Notifications marked as read');
      setSelectedIds([]);
      mutate();
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsMarking(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading notifications...</div>;
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'transaction_created':
        return '📝';
      case 'payment_received':
        return '💳';
      case 'delivery_confirmed':
        return '✅';
      case 'dispute_opened':
        return '⚠️';
      case 'dispute_resolved':
        return '✔️';
      case 'credit_updated':
        return '📊';
      default:
        return '📢';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-muted-foreground mt-1">{unreadCount} unread messages</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            onClick={handleMarkAllAsRead}
            disabled={isMarking || selectedIds.length === 0}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((notification: any) => (
            <Card
              key={notification._id}
              className={`p-6 border-0 shadow-sm cursor-pointer transition-all ${
                !notification.read ? 'bg-primary/5 border-l-4 border-l-primary' : ''
              }`}
              onClick={() => {
                if (!notification.read) {
                  handleMarkAsRead(notification._id);
                }
              }}
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex gap-4 flex-1">
                  <div className="text-3xl flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{notification.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(notification.createdAt).toLocaleDateString()} at{' '}
                      {new Date(notification.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                {!notification.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkAsRead(notification._id);
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center border-0 shadow-sm">
          <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">No notifications yet</p>
          <p className="text-sm text-muted-foreground mt-2">
            You'll receive notifications about your transactions, payments, and disputes here.
          </p>
        </Card>
      )}
    </div>
  );
}
