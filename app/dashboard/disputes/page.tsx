'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import useSWR from 'swr';
import { useSession } from 'next-auth/react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function DisputesPage() {
  const { data: session } = useSession();
  const { data, isLoading } = useSWR('/api/disputes', fetcher);
  const disputes = data?.disputes || [];
  const userRole = (session?.user as any)?.role;

  if (isLoading) {
    return <div className="text-center py-12">Loading disputes...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Disputes</h1>
          <p className="text-muted-foreground mt-1">Manage transaction disputes</p>
        </div>
        {userRole !== 'admin' && (
          <Link href="/dashboard/disputes/new">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              File a Dispute
            </Button>
          </Link>
        )}
      </div>

      {/* Disputes List */}
      {disputes.length > 0 ? (
        <div className="space-y-3">
          {disputes.map((dispute: any) => (
            <Link
              key={dispute._id}
              href={`/dashboard/disputes/${dispute._id}`}
            >
              <Card className="p-6 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-foreground">{dispute.title}</h3>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        dispute.status === 'resolved' ? 'bg-green-100 text-green-800' :
                        dispute.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {dispute.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{dispute.description}</p>
                    <div className="text-xs text-muted-foreground">
                      <p>Reason: {dispute.reason}</p>
                      <p>Complaint Date: {new Date(dispute.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  {dispute.resolutionAmount && (
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">₦{dispute.resolutionAmount.toLocaleString()}</p>
                      {dispute.resolutionType && (
                        <p className="text-xs text-muted-foreground">{dispute.resolutionType}</p>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center border-0 shadow-sm">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">No disputes</p>
        </Card>
      )}
    </div>
  );
}
