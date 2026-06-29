'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useState } from 'react';
import Link from 'next/link';

const reasons = [
  'Non-delivery of goods',
  'Damaged goods received',
  'Wrong goods received',
  'Non-payment',
  'Quality mismatch',
  'Delayed delivery',
  'Other',
];

export default function NewDisputePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const transactionId = searchParams.get('transactionId');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    reason: '',
  });

  if (!transactionId) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">No transaction selected</p>
        <Link href="/dashboard/transactions">
          <Button variant="outline">Back to Transactions</Button>
        </Link>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.reason) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          ...formData,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || 'Failed to file dispute');
        return;
      }

      toast.success('Dispute filed successfully');
      router.push(`/dashboard/disputes/${result.dispute._id}`);
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Link href="/dashboard/disputes">
        <Button variant="outline" className="mb-4">← Back</Button>
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-foreground">File a Dispute</h1>
        <p className="text-muted-foreground mt-1">Describe the issue with this transaction</p>
      </div>

      {/* Form */}
      <Card className="p-8 border-0 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-foreground">Dispute Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Brief summary of the dispute"
              value={formData.title}
              onChange={handleChange}
              disabled={isSubmitting}
              className="bg-input border-border"
            />
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-foreground">Reason for Dispute</Label>
            <Select value={formData.reason} onValueChange={(value) => setFormData((prev) => ({ ...prev, reason: value }))}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                {reasons.map((reason) => (
                  <SelectItem key={reason} value={reason}>
                    {reason}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-foreground">Detailed Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Please provide detailed information about the dispute"
              value={formData.description}
              onChange={handleChange}
              disabled={isSubmitting}
              rows={6}
              className="bg-input border-border"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isSubmitting ? 'Submitting...' : 'File Dispute'}
            </Button>
            <Link href="/dashboard/disputes" className="flex-1">
              <Button type="button" variant="outline" className="w-full">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>

      {/* Help */}
      <Card className="p-6 border-0 shadow-sm bg-secondary/20">
        <h3 className="font-semibold text-foreground mb-3">Dispute Guidelines</h3>
        <ul className="text-sm text-muted-foreground space-y-2">
          <li>• Be specific and detailed in your description</li>
          <li>• Provide evidence or documentation if available</li>
          <li>• Our admin team will review within 24-48 hours</li>
          <li>• You can attach documents to the dispute after creation</li>
          <li>• The other party will be notified and given a chance to respond</li>
        </ul>
      </Card>
    </div>
  );
}
