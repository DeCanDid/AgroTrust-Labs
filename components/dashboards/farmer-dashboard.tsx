'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Sprout, ShoppingCart, DollarSign, TrendingUp } from 'lucide-react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function FarmerDashboard() {
  const { data: userData } = useSWR('/api/users/profile', fetcher);
  const { data: transactionData } = useSWR('/api/transactions', fetcher);

  const user = userData?.user;
  const transactions = transactionData?.transactions || [];

  const stats = [
    {
      label: 'Credit Score',
      value: user?.creditScore || 0,
      icon: TrendingUp,
      color: 'text-primary',
    },
    {
      label: 'Total Transactions',
      value: user?.totalTransactions || 0,
      icon: ShoppingCart,
      color: 'text-accent',
    },
    {
      label: 'Successful Sales',
      value: user?.successfulTransactions || 0,
      icon: DollarSign,
      color: 'text-primary',
    },
    {
      label: 'Active Products',
      value: transactions.filter((t: any) => t.status === 'pending').length,
      icon: Sprout,
      color: 'text-accent',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start max-md:flex-col max-md:gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}</h1>
          <p className="text-muted-foreground mt-1">{user?.businessName || 'Farmer Account'}</p>
        </div>
        <Link href="/dashboard/products/new">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground w-full max-md:w-auto">
            List New Product
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6 border-0 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} bg-secondary/20 p-3 rounded-lg`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-foreground">Recent Orders</h2>
          <Link href="/dashboard/transactions">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {transactions.length > 0 ? (
          <div className="space-y-3">
            {transactions.slice(0, 5).map((transaction: any) => (
              <Link
                key={transaction._id}
                href={`/dashboard/transactions/${transaction._id}`}
              >
                <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-foreground">{transaction.productName}</p>
                      <p className="text-sm text-muted-foreground">
                        {transaction.quantity} {transaction.unit} × ₦{transaction.pricePerUnit.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">₦{transaction.totalAmount.toLocaleString()}</p>
                      <p className={`text-xs font-medium ${
                        transaction.status === 'completed' ? 'text-green-600' :
                        transaction.status === 'disputed' ? 'text-red-600' : 'text-yellow-600'
                      }`}>
                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center border-0 shadow-sm">
            <Sprout className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No products listed yet</p>
            <Link href="/dashboard/products/new" className="mt-4 inline-block">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                List Your First Product
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}
