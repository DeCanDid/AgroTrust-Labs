'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ShoppingCart, Plus } from 'lucide-react';
import useSWR from 'swr';
import { useSession } from 'next-auth/react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TransactionsPage() {
  const { data: session } = useSession();
  const { data, isLoading } = useSWR('/api/transactions', fetcher);
  const transactions = data?.transactions || [];
  const userRole = (session?.user as any)?.role;

  if (isLoading) {
    return <div className="text-center py-12">Loading transactions...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground mt-1">Manage your agricultural transactions</p>
        </div>
        {userRole === 'buyer' && (
          <Link href="/dashboard/browse">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Transaction
            </Button>
          </Link>
        )}
      </div>

      {/* Transactions List */}
      {transactions.length > 0 ? (
        <div className="space-y-3">
          {transactions.map((transaction: any) => (
            <Link
              key={transaction._id}
              href={`/dashboard/transactions/${transaction._id}`}
            >
              <Card className="p-6 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-foreground">{transaction.productName}</h3>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transaction.status === 'disputed' ? 'bg-red-100 text-red-800' :
                        transaction.status === 'payment_initiated' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {transaction.status.replace(/_/g, ' ').charAt(0).toUpperCase() + transaction.status.slice(1).replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{transaction.productDescription}</p>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Quantity</p>
                        <p className="font-medium text-foreground">{transaction.quantity} {transaction.unit}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Expected Delivery</p>
                        <p className="font-medium text-foreground">
                          {new Date(transaction.expectedDeliveryDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Trader</p>
                        <p className="font-medium text-foreground">
                          {userRole === 'farmer' ? transaction.buyerId.name : transaction.farmerId.name}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">₦{transaction.totalAmount.toLocaleString()}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center border-0 shadow-sm">
          <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground mb-6">No transactions found</p>
          {userRole === 'buyer' && (
            <Link href="/dashboard/browse">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Start Shopping
              </Button>
            </Link>
          )}
        </Card>
      )}
    </div>
  );
}
