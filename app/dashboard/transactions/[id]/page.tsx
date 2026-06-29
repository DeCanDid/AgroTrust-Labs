'use client';

import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TransactionDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data, isLoading, mutate } = useSWR(`/api/transactions/${id}`, fetcher);
  const [isProcessing, setIsProcessing] = useState(false);

  const transaction = data?.transaction;

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: id,
          paymentMethod: 'card',
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || 'Failed to initiate payment');
        return;
      }

      toast.success('Payment initiated. Redirecting to payment gateway...');
      mutate();
      // In a real app, redirect to payment gateway
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompleteDelivery = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'completed',
          actualDeliveryDate: new Date(),
        }),
      });

      if (!res.ok) {
        toast.error('Failed to complete delivery');
        return;
      }

      toast.success('Delivery marked as complete');
      mutate();
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading transaction details...</div>;
  }

  if (!transaction) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Transaction not found</p>
        <Link href="/dashboard/transactions">
          <Button variant="outline">Back to Transactions</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Link href="/dashboard/transactions">
        <Button variant="outline" className="mb-4">← Back</Button>
      </Link>

      {/* Main Details */}
      <Card className="p-8 border-0 shadow-sm">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{transaction.productName}</h1>
            <p className="text-muted-foreground mt-2">ID: {transaction.transactionId}</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold text-primary">₦{transaction.totalAmount.toLocaleString()}</p>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mt-2 ${
              transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
              transaction.status === 'disputed' ? 'bg-red-100 text-red-800' :
              transaction.status === 'payment_initiated' ? 'bg-blue-100 text-blue-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {transaction.status.replace(/_/g, ' ').charAt(0).toUpperCase() + transaction.status.slice(1).replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 pb-8 border-b border-border">
          <div>
            <h3 className="font-semibold text-foreground mb-4">Product Details</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Description</p>
                <p className="text-foreground">{transaction.productDescription || 'N/A'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Quantity</p>
                <p className="text-foreground">{transaction.quantity} {transaction.unit}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Price per Unit</p>
                <p className="text-foreground">₦{transaction.pricePerUnit.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">Delivery Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Location</p>
                <p className="text-foreground">{transaction.deliveryLocation || 'N/A'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Expected Delivery</p>
                <p className="text-foreground">{new Date(transaction.expectedDeliveryDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Actual Delivery</p>
                <p className="text-foreground">{transaction.actualDeliveryDate ? new Date(transaction.actualDeliveryDate).toLocaleDateString() : 'Pending'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Parties */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <h3 className="font-semibold text-foreground mb-4">Farmer</h3>
            <div className="p-4 bg-secondary/20 rounded-lg">
              <p className="font-medium text-foreground">{transaction.farmerId.name}</p>
              <p className="text-sm text-muted-foreground">{transaction.farmerId.email}</p>
              {transaction.farmerId.creditScore !== undefined && (
                <p className="text-sm text-muted-foreground mt-2">Credit Score: {transaction.farmerId.creditScore}</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">Buyer</h3>
            <div className="p-4 bg-secondary/20 rounded-lg">
              <p className="font-medium text-foreground">{transaction.buyerId.name}</p>
              <p className="text-sm text-muted-foreground">{transaction.buyerId.email}</p>
              {transaction.buyerId.creditScore !== undefined && (
                <p className="text-sm text-muted-foreground mt-2">Credit Score: {transaction.buyerId.creditScore}</p>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          {transaction.status === 'pending' && (
            <Button
              onClick={handlePayment}
              disabled={isProcessing}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isProcessing ? 'Processing...' : 'Initiate Payment'}
            </Button>
          )}
          {transaction.status === 'payment_initiated' && (
            <Button
              onClick={handleCompleteDelivery}
              disabled={isProcessing}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isProcessing ? 'Processing...' : 'Mark as Delivered'}
            </Button>
          )}
          {transaction.status === 'completed' && (
            <Button variant="outline" disabled>
              Completed
            </Button>
          )}
          {transaction.status !== 'disputed' && transaction.status !== 'completed' && (
            <Link href={`/dashboard/disputes/new?transactionId=${id}`}>
              <Button variant="destructive">
                File Dispute
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
