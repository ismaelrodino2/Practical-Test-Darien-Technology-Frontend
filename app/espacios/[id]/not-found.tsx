// Not found page for spaces

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function SpaceNotFound() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Espacio no encontrado</h1>
        <p className="text-gray-600 mb-6">
          El espacio que estás buscando no existe o ha sido eliminado.
        </p>
        <Link
          href="/espacios"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a espacios
        </Link>
      </div>
    </div>
  );
}

