// Client component for reservations list with pagination and delete

'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ReservationsResponse } from '@/types';
import ReservationCard from './ReservationCard';
import Link from 'next/link';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface ReservationsListProps {
  initialData: ReservationsResponse;
}

export default function ReservationsList({ initialData }: ReservationsListProps) {
  console.log("initialData",initialData)
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = 10;

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta reserva?')) {
      return;
    }

    setDeletingId(id);
    try {
      await apiClient.deleteReservation(id);
      startTransition(() => {
        router.refresh();
      });
    } catch (err: any) {
      alert(`Error al eliminar la reserva: ${err.message || 'Error desconocido'}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= initialData.pagination.total_pages) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', newPage.toString());
      router.push(`/reservas?${params.toString()}`);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reservas</h1>
          <p className="text-gray-600 mt-2">
            Gestiona tus reservas existentes
          </p>
        </div>
        <Link
          href="/reservas/nueva"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nueva Reserva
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
                Mostrando {((page - 1) * pageSize) + 1} -{' '}
                {Math.min(page * pageSize, initialData.pagination.total)} de{' '}
                {initialData.pagination.total} reservas
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1 || isPending}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>
                <span className="px-4 py-2 text-gray-700">
                  Página {page} de {initialData.pagination.total_pages}
                </span>
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === initialData.pagination.total_pages || isPending}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-gray-600 mb-4">No hay reservas registradas.</p>
          <Link
            href="/reservas/nueva"
            className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Crear primera reserva
          </Link>
        </div>
      )}
    </>
  );
}

