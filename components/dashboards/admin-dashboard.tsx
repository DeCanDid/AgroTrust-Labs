'use client';

import { Card } from '@/components/ui/card';
import { BarChart3, Users, ShoppingCart, AlertTriangle } from 'lucide-react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function AdminDashboard() {
  const { data: transactionData } = useSWR('/api/transactions', fetcher);
  const { data: disputeData } = useSWR('/api/disputes', fetcher);

  const transactions = transactionData?.transactions || [];
  const disputes = disputeData?.disputes || [];

  const totalRevenue = transactions
    .filter((t: any) => t.status === 'completed')
    .reduce((sum: number, t: any) => sum + t.totalAmount, 0);

  const pendingDisputes = disputes.filter((d: any) => d.status === 'open' || d.status === 'investigating').length;

  const stats = [
    {
      label: 'Total Transactions',
      value: transactions.length,
      icon: ShoppingCart,
    },
    {
      label: 'Total Revenue',
      value: `₦${totalRevenue.toLocaleString()}`,
      icon: BarChart3,
    },
    {
      label: 'Open Disputes',
      value: pendingDisputes,
      icon: AlertTriangle,
    },
    {
      label: 'Platform Users',
      value: '200+',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform overview and management</p>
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
                <div className="text-primary bg-secondary/20 p-3 rounded-lg">
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Transactions Table */}
      <Card className="p-6 border-0 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-muted-foreground font-medium">Transaction ID</th>
                <th className="text-left py-3 text-muted-foreground font-medium">Product</th>
                <th className="text-left py-3 text-muted-foreground font-medium">Amount</th>
                <th className="text-left py-3 text-muted-foreground font-medium">Status</th>
                <th className="text-left py-3 text-muted-foreground font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 10).map((transaction: any) => (
                <tr key={transaction._id} className="border-b border-border hover:bg-secondary/20">
                  <td className="py-3 text-foreground">{transaction.transactionId}</td>
                  <td className="py-3 text-foreground">{transaction.productName}</td>
                  <td className="py-3 text-foreground">₦{transaction.totalAmount.toLocaleString()}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                      transaction.status === 'disputed' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {transaction.status}
                    </span>
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pending Disputes */}
      <Card className="p-6 border-0 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">Pending Disputes ({pendingDisputes})</h2>
        <div className="space-y-3">
          {disputes.filter((d: any) => d.status === 'open' || d.status === 'investigating').slice(0, 5).map((dispute: any) => (
            <div key={dispute._id} className="flex justify-between items-center p-3 bg-secondary/20 rounded-lg">
              <div>
                <p className="font-medium text-foreground">{dispute.title}</p>
                <p className="text-sm text-muted-foreground">{dispute.reason}</p>
              </div>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                {dispute.status}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
