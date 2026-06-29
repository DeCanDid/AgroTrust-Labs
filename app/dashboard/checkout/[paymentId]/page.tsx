'use client';

import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useState } from 'react';
import useSWR from 'swr';
import { Lock } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const paymentId = params.paymentId as string;

  const { data, isLoading } = useSWR(`/api/payments?id=${paymentId}`, fetcher);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');

  const payment = data?.payments?.[0];

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s/g, '').slice(0, 16);
    const formatted = value.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setExpiryDate(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cardNumber || !expiryDate || !cvv || !cardName) {
      toast.error('Please fill in all card details');
      return;
    }

    if (cardNumber.replace(/\s/g, '').length !== 16) {
      toast.error('Card number must be 16 digits');
      return;
    }

    if (cvv.length < 3 || cvv.length > 4) {
      toast.error('CVV must be 3 or 4 digits');
      return;
    }

    setIsProcessing(true);

    try {
      const res = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId,
          cardNumber: cardNumber.replace(/\s/g, ''),
          expiryDate,
          cvv,
        }),
      });

      const result = await res.json();

      if (result.success) {
        toast.success('Payment processed successfully!');
        setTimeout(() => {
          router.push(`/dashboard/transactions/${payment?.transactionId?._id}`);
        }, 1500);
      } else {
        toast.error(result.message || 'Payment failed');
      }
    } catch (error) {
      toast.error('An error occurred during payment');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading payment details...</div>;
  }

  if (!payment) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Payment not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Complete Payment</h1>
        <p className="text-muted-foreground mt-1">Secure payment via Interswitch</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="md:col-span-2 p-8 border-0 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Card Number */}
            <div className="space-y-2">
              <Label htmlFor="cardNumber" className="text-foreground">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={handleCardNumberChange}
                disabled={isProcessing}
                className="bg-input border-border text-lg font-mono"
              />
              <p className="text-xs text-muted-foreground">Test: 4111111111111111</p>
            </div>

            {/* Card Name */}
            <div className="space-y-2">
              <Label htmlFor="cardName" className="text-foreground">Cardholder Name</Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                disabled={isProcessing}
                className="bg-input border-border"
              />
            </div>

            {/* Expiry and CVV */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiry" className="text-foreground">Expiry Date</Label>
                <Input
                  id="expiry"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={handleExpiryChange}
                  disabled={isProcessing}
                  className="bg-input border-border font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv" className="text-foreground">CVV</Label>
                <Input
                  id="cvv"
                  type="password"
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  disabled={isProcessing}
                  className="bg-input border-border font-mono"
                  maxLength={4}
                />
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-secondary/20 border border-border p-4 rounded-lg flex gap-3">
              <Lock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Secure Payment</p>
                <p>Your card information is encrypted and will not be stored. This is a demo environment.</p>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isProcessing}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11"
            >
              {isProcessing ? 'Processing...' : `Pay ₦${payment.amount.toLocaleString()}`}
            </Button>
          </form>
        </Card>

        {/* Summary */}
        <Card className="p-6 border-0 shadow-sm h-fit">
          <h3 className="font-semibold text-foreground mb-4">Order Summary</h3>

          <div className="space-y-3 pb-4 border-b border-border">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount</span>
              <span className="text-foreground font-medium">₦{payment.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Gateway</span>
              <span className="text-foreground font-medium">Interswitch</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Reference</span>
              <span className="text-foreground font-mono text-xs">{payment.reference}</span>
            </div>
          </div>

          <div className="mt-4 pt-4 space-y-2">
            <p className="text-xs text-muted-foreground">
              <strong>Demo Cards:</strong>
            </p>
            <p className="text-xs text-muted-foreground">
              Visa: 4111111111111111
            </p>
            <p className="text-xs text-muted-foreground">
              Mastercard: 5555555555554444
            </p>
            <p className="text-xs text-muted-foreground">
              Any future expiry date and 3-digit CVV
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
