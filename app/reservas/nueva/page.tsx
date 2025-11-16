// Create new reservation page

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import CreateReservationForm from '@/components/CreateReservationForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NewReservationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const espacioId = searchParams.get('espacio_id') || undefined;

  const handleSuccess = () => {
    router.push('/reservas');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        href="/reservas"
        className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-2 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a reservas
      </Link>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Nueva Reserva</h1>
        <p className="text-gray-600 mb-8">
          Completa el formulario para crear una nueva reserva
        </p>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <CreateReservationForm
            onSuccess={handleSuccess}
            preselectedSpaceId={espacioId}
          />
        </div>
      </div>
    </div>
  );
}

