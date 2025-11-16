// Space details page - Server Component

import { getSpaceById } from '@/lib/api-server';
import type { Space } from '@/types';
import ErrorAlert from '@/components/ErrorAlert';
import Link from 'next/link';
import { ArrowLeft, Users, MapPin } from 'lucide-react';
import { notFound } from 'next/navigation';

interface SpaceDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function SpaceDetailsPage({ params }: SpaceDetailsPageProps) {
  const { id } = await params;
  let space: Space | null = null;
  let error: { message: string; status?: number } | null = null;

  try {
    space = await getSpaceById(id);
  } catch (err: any) {
    error = {
      message: err.message || 'Error al cargar el espacio',
      status: err.status,
    };
    
    if (err.status === 404) {
      notFound();
    }
  }

  if (error && !space) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorAlert error={error} />
        <Link
          href="/espacios"
          className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-2 mt-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a espacios
        </Link>
      </div>
    );
  }

  if (!space) {
    notFound();
  }

  const getTypeLabel = (tipo: string) => {
    return tipo === 'sala_reunion' ? 'Sala de Reunión' : 'Espacio Compartido';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        href="/espacios"
        className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-2 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a espacios
      </Link>

      <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{space.name}</h1>
            <p className="text-gray-600 text-lg">
              Espacio en ubicación #{space.locationId}
            </p>
          </div>
        </div>

        {space.description && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Descripción</h2>
            <p className="text-gray-700 leading-relaxed">{space.description}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-gray-500" />
            <div>
              <p className="text-sm text-gray-500">Capacidad</p>
              <p className="text-lg font-semibold text-gray-900">
                {space.capacity} personas
              </p>
            </div>
          </div>

          {space.reference && (
            <div className="flex items-center gap-3">
              <MapPin className="w-6 h-6 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Referencia</p>
                <p className="text-lg font-semibold text-gray-900">{space.reference}</p>
              </div>
            </div>
          )}
        </div>

        <div className="pt-6 border-t border-gray-200">
          <Link
            href={`/reservas/nueva?espacio_id=${space.id}`}
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Reservar este espacio
          </Link>
        </div>
      </div>
    </div>
  );
}
