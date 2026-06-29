'use client';

import { Card } from '@/components/ui/card';
import { DollarSign } from 'lucide-react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function PaymentsPage() {
  const { data, isLoading } = useSWR('/api/payments', fetcher);
  const payments = data?.payments || [];

  const stats = {
    total: payments.length,
    successful: payments.filter((p: any) => p.status === 'successful').length,
    pending: payments.filter((p: any) => p.status === 'pending').length,
    totalAmount: payments
      .filter((p: any) => p.status === 'successful')
      .reduce((sum: number, p: any) => sum + p.amount, 0),
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading payments...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Payments</h1>
        <p className="text-muted-foreground mt-1">Track your payment history</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 border-0 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-muted-foreground">Total Payments</p>
              <p className="text-3xl font-bold text-foreground mt-2">{stats.total}</p>
            </div>
            <div className="text-primary bg-secondary/20 p-3 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-0 shadow-sm">
          <div>
            <p className="text-sm text-muted-foreground">Successful</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.successful}</p>
          </div>
        </Card>

        <Card className="p-6 border-0 shadow-sm">
          <div>
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending}</p>
          </div>
        </Card>

        <Card className="p-6 border-0 shadow-sm">
          <div>
            <p className="text-sm text-muted-foreground">Total Processed</p>
            <p className="text-2xl font-bold text-primary mt-2">₦{stats.totalAmount.toLocaleString()}</p>
          </div>
        </Card>
      </div>

      {/* Payments List */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/20">
                <th className="text-left py-4 px-6 text-muted-foreground font-medium">Reference</th>
                <th className="text-left py-4 px-6 text-muted-foreground font-medium">Amount</th>
                <th className="text-left py-4 px-6 text-muted-foreground font-medium">Status</th>
                <th className="text-left py-4 px-6 text-muted-foreground font-medium">Gateway</th>
                <th className="text-left py-4 px-6 text-muted-foreground font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment: any) => (
                <tr key={payment._id} className="border-b border-border hover:bg-secondary/10">
                  <td className="py-4 px-6 text-foreground font-medium">{payment.reference}</td>
                  <td className="py-4 px-6 text-foreground">₦{payment.amount.toLocaleString()}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      payment.status === 'successful' ? 'bg-green-100 text-green-800' :
                      payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-foreground">{payment.gateway}</td>
                  <td className="py-4 px-6 text-muted-foreground">{new Date(payment.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
