// Reservations list page - Server Component

import { getReservations } from '@/lib/api-server';
import type { ReservationsResponse } from '@/types';
import ErrorAlert from '@/components/ErrorAlert';
import ReservationsList from '@/components/ReservationsList';

interface ReservationsPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ReservationsPage({ searchParams }: ReservationsPageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || '1', 10);
  const pageSize = 10;

  let response: ReservationsResponse | null = null;
  let error: { message: string; status?: number } | null = null;

  try {
    response = await getReservations(page, pageSize);
  } catch (err: any) {
    error = {
      message: err.message || 'Error al cargar las reservas',
      status: err.status,
    };
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {error ? (
        <ErrorAlert error={error} />
      ) : response ? (
        <ReservationsList initialData={response} />
      ) : null}
    </div>
  );
}
