'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import useSWR from 'swr';
import { Sprout, Edit, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function MyProductsPage() {
  const { data, mutate, isLoading } = useSWR('/api/products?status=active', fetcher);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const products = data?.products || [];

  const handleDelete = async () => {
    if (!deleteId) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/products/${deleteId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        toast.error('Failed to delete product');
        return;
      }

      toast.success('Product deleted successfully');
      mutate();
      setDeleteId(null);
    } catch (error: any) {
      console.error('[Delete Product] Error:', error);
      toast.error('An error occurred while deleting the product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Products</h1>
          <p className="text-muted-foreground mt-1">Manage your agricultural listings</p>
        </div>
        <Link href="/dashboard/products/new">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
            <Plus className="w-4 h-4" />
            List New Product
          </Button>
        </Link>
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="h-96 bg-muted animate-pulse" />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product: any) => (
            <Card key={product._id} className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              {/* Product Image */}
              <div className="h-48 bg-secondary/20 flex items-center justify-center">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <Sprout className="w-12 h-12 text-muted-foreground" />
                )}
              </div>

              {/* Product Info */}
              <div className="p-4 flex-1 flex flex-col">
                {/* Name and Category */}
                <div className="mb-3">
                  <h3 className="font-semibold text-foreground text-lg line-clamp-2">{product.name}</h3>
                  <Badge variant="secondary" className="mt-2 w-fit">
                    {product.category}
                  </Badge>
                </div>

                {/* Description */}
                {product.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{product.description}</p>
                )}

                {/* Quantity and Price */}
                <div className="space-y-2 mb-4 flex-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Quantity Available:</span>
                    <span className="font-medium text-foreground">
                      {product.quantity} {product.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Price per {product.unit}:</span>
                    <span className="font-medium text-foreground">₦{Number(product.pricePerUnit).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold border-t border-border pt-2">
                    <span className="text-muted-foreground">Total Value:</span>
                    <span className="text-primary">₦{Number(product.totalPrice).toLocaleString()}</span>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mb-4">
                  <Badge
                    variant={product.status === 'active' ? 'default' : 'secondary'}
                    className="w-fit"
                  >
                    {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                  </Badge>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-auto pt-4 border-t border-border">
                  <Link href={`/dashboard/products/${product._id}`} className="flex-1">
                    <Button variant="outline" className="w-full gap-2 text-xs">
                      <Edit className="w-4 h-4" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteId(product._id)}
                    className="w-10 gap-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center border-0 shadow-sm">
          <Sprout className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No Products Yet</h3>
          <p className="text-muted-foreground mb-6">Start by listing your first agricultural product</p>
          <Link href="/dashboard/products/new">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              <Plus className="w-4 h-4" />
              List Your First Product
            </Button>
          </Link>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
