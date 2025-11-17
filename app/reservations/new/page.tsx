// Create new reservation page - Server Component

import { getSpaces } from '@/lib/api-server';
import type { Space } from '@/types';
import CreateReservationForm from '@/components/CreateReservationForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ErrorAlert from '@/components/ErrorAlert';

interface NewReservationPageProps {
  searchParams: Promise<{ space_id?: string }>;
}

export default async function NewReservationPage({
  searchParams,
}: NewReservationPageProps) {
  const params = await searchParams;
  const spaceId = params.space_id || undefined;

  let spaces: Space[] = [];
  let error: { message: string; status?: number } | null = null;

  try {
    spaces = await getSpaces();
  } catch (err: any) {
    error = {
      message: err.message || 'Error loading spaces',
      status: err.status,
    };
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        href="/reservations"
        className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-2 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to reservations
      </Link>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">New Reservation</h1>
        <p className="text-gray-600 mb-8">
          Complete the form to create a new reservation
        </p>

        {error && <ErrorAlert error={error} />}

        <div className="bg-white rounded-lg shadow-lg p-8">
          <CreateReservationForm
            spaces={spaces}
            preselectedSpaceId={spaceId}
          />
        </div>
      </div>
    </div>
  );
}

