// Client component for reservations list with pagination and delete

'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ReservationsResponse } from '@/types';
import ReservationCard from './ReservationCard';
import Link from 'next/link';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { deleteReservationAction } from '@/app/actions';

interface ReservationsListProps {
  initialData: ReservationsResponse;
}

export default function ReservationsList({ initialData }: ReservationsListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = 10;

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reservation?')) {
      return;
    }

    setDeletingId(id);
    const result = await deleteReservationAction(id);
    
    if (result.success) {
      startTransition(() => {
        router.refresh();
      });
    } else {
      alert(`Error deleting reservation: ${result.error.message || 'Unknown error'}`);
    }
    
    setDeletingId(null);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= initialData.pagination.total_pages) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', newPage.toString());
      router.push(`/reservations?${params.toString()}`);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reservations</h1>
          <p className="text-gray-600 mt-2">
            Manage your existing reservations
          </p>
        </div>
        <Link
          href="/reservations/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Reservation
        </Link>
      </div>

      {initialData && initialData.data.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {initialData.data.map((reservation) => (
              <ReservationCard
                key={reservation.id}
                reservation={reservation}
                onDelete={handleDelete}
                deleting={deletingId === reservation.id}
              />
            ))}
          </div>

          {/* Pagination */}
          {initialData.pagination.total_pages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-lg shadow-md p-4">
              <div className="text-sm text-gray-600">
                Showing {((page - 1) * pageSize) + 1} -{' '}
                {Math.min(page * pageSize, initialData.pagination.total)} of{' '}
                {initialData.pagination.total} reservations
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1 || isPending}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="px-4 py-2 text-gray-700">
                  Page {page} of {initialData.pagination.total_pages}
                </span>
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === initialData.pagination.total_pages || isPending}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-gray-600 mb-4">No reservations registered.</p>
          <Link
            href="/reservations/new"
            className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create first reservation
          </Link>
        </div>
      )}
    </>
  );
}

