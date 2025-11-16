// Spaces list page - Server Component

import { getSpaces } from '@/lib/api-server';
import type { Space } from '@/types';
import SpaceCard from '@/components/SpaceCard';
import ErrorAlert from '@/components/ErrorAlert';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function SpacesPage() {
  let spaces: Space[] = [];
  let error: { message: string; status?: number } | null = null;

  try {
    spaces = await getSpaces();
  } catch (err: any) {
    error = {
      message: err.message || 'Error al cargar los espacios',
      status: err.status,
    };
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Espacios Disponibles</h1>
          <p className="text-gray-600 mt-2">
            Explora los espacios disponibles para reservar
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

      {error && <ErrorAlert error={error} />}

      {spaces && spaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spaces.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </div>
      ) : (
        !error && (
          <div className="text-center py-12">
            <p className="text-gray-600">No hay espacios disponibles en este momento.</p>
          </div>
        )
      )}
    </div>
  );
}
