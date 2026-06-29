'use client';

import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function DisputeDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: session } = useSession();
  const { data, isLoading, mutate } = useSWR(`/api/disputes/${id}`, fetcher);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resolutionData, setResolutionData] = useState({
    type: 'refund' as const,
    amount: '',
    notes: '',
  });

  const dispute = data?.dispute;
  const isAdmin = (session?.user as any)?.role === 'admin';

  const handleResolveDispute = async () => {
    if (!resolutionData.type || !resolutionData.amount || !resolutionData.notes) {
      toast.error('Please fill in all resolution details');
      return;
    }

    setIsProcessing(true);

    try {
      const res = await fetch(`/api/disputes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'resolved',
          resolutionType: resolutionData.type,
          resolutionAmount: parseFloat(resolutionData.amount),
          resolutionNotes: resolutionData.notes,
        }),
      });

      if (!res.ok) {
        toast.error('Failed to resolve dispute');
        return;
      }

      toast.success('Dispute resolved successfully');
      mutate();
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading dispute details...</div>;
  }

  if (!dispute) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Dispute not found</p>
        <Link href="/dashboard/disputes">
          <Button variant="outline">Back to Disputes</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Link href="/dashboard/disputes">
        <Button variant="outline" className="mb-4">← Back</Button>
      </Link>

      {/* Details Card */}
      <Card className="p-8 border-0 shadow-sm">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{dispute.title}</h1>
            <p className="text-muted-foreground mt-2">ID: {dispute._id}</p>
          </div>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            dispute.status === 'resolved' ? 'bg-green-100 text-green-800' :
            dispute.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
            'bg-red-100 text-red-800'
          }`}>
            {dispute.status}
          </span>
        </div>

        {/* Dispute Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 pb-8 border-b border-border">
          <div>
            <h3 className="font-semibold text-foreground mb-4">Dispute Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Reason</p>
                <p className="text-foreground font-medium">{dispute.reason}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Description</p>
                <p className="text-foreground">{dispute.description}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Filed Date</p>
                <p className="text-foreground">{new Date(dispute.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">Parties Involved</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Complainant</p>
                <p className="text-foreground font-medium">{dispute.complainantId.name}</p>
                <p className="text-xs text-muted-foreground">{dispute.complainantId.email}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Respondent</p>
                <p className="text-foreground font-medium">{dispute.respondentId.name}</p>
                <p className="text-xs text-muted-foreground">{dispute.respondentId.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Transaction Link */}
        <div className="mb-8 pb-8 border-b border-border">
          <h3 className="font-semibold text-foreground mb-3">Related Transaction</h3>
          <Link href={`/dashboard/transactions/${dispute.transactionId._id}`}>
            <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-foreground">{dispute.transactionId.productName}</p>
                  <p className="text-sm text-muted-foreground">{dispute.transactionId.transactionId}</p>
                </div>
                <p className="font-semibold text-primary">₦{dispute.transactionId.totalAmount.toLocaleString()}</p>
              </div>
            </Card>
          </Link>
        </div>

        {/* Resolution */}
        {dispute.status === 'resolved' && dispute.resolutionAmount ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h3 className="font-semibold text-green-900 mb-3">Resolution</h3>
            <div className="space-y-2 text-sm text-green-800">
              <div className="flex justify-between">
                <span>Resolution Type:</span>
                <span className="font-medium capitalize">{dispute.resolutionType}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount:</span>
                <span className="font-medium">₦{dispute.resolutionAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Notes:</span>
                <span>{dispute.resolutionNotes}</span>
              </div>
            </div>
          </div>
        ) : isAdmin && dispute.status !== 'resolved' ? (
          <div className="bg-secondary/20 border border-border rounded-lg p-6">
            <h3 className="font-semibold text-foreground mb-4">Resolve Dispute (Admin Only)</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-foreground">Resolution Type</Label>
                <Select value={resolutionData.type} onValueChange={(value) => setResolutionData((prev) => ({ ...prev, type: value as any }))}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="refund">Full Refund</SelectItem>
                    <SelectItem value="partial_refund">Partial Refund</SelectItem>
                    <SelectItem value="no_refund">No Refund</SelectItem>
                    <SelectItem value="replacement">Replacement</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount" className="text-foreground">Amount</Label>
                <input
                  type="number"
                  value={resolutionData.amount}
                  onChange={(e) => setResolutionData((prev) => ({ ...prev, amount: e.target.value }))}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="text-foreground">Resolution Notes</Label>
                <Textarea
                  id="notes"
                  value={resolutionData.notes}
                  onChange={(e) => setResolutionData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Explain the resolution..."
                  rows={4}
                  className="bg-input border-border"
                />
              </div>

              <Button
                onClick={handleResolveDispute}
                disabled={isProcessing}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isProcessing ? 'Processing...' : 'Mark as Resolved'}
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
