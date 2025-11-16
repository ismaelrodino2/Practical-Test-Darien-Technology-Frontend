// Error alert component for displaying API errors

'use client';

import { AlertCircle, X } from 'lucide-react';
import { useState } from 'react';
import type { ApiError } from '@/types';

interface ErrorAlertProps {
  error: ApiError | { message: string; status?: number } | null;
  onDismiss?: () => void;
}

export default function ErrorAlert({ error, onDismiss }: ErrorAlertProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!error || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
      <div className="flex-1">
        <p className="font-semibold">Error</p>
        <p className="text-sm">{error.message}</p>
        {error.status && (
          <p className="text-xs mt-1 opacity-75">
            Status Code: {error.status}
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={handleDismiss}
          className="text-red-600 hover:text-red-800 shrink-0"
          aria-label="Dismiss error"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

