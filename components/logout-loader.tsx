'use client';

import { useState, useEffect } from 'react';

interface LogoutLoaderProps {
  isVisible: boolean;
}

export default function LogoutLoader({ isVisible }: LogoutLoaderProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-card rounded-lg p-8 text-center shadow-lg">
        <div className="flex justify-center mb-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20"></div>
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          </div>
        </div>
        <p className="text-foreground font-medium">Logging out...</p>
        <p className="text-muted-foreground text-sm mt-1">Redirecting to login</p>
      </div>
    </div>
  );
}
