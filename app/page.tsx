// Home page with navigation - Server Component

import Link from 'next/link';
import { Calendar, MapPin, Settings, Home as HomeIcon } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Sistema de Gestión de Reservas
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Gestiona las reservas de espacios de coworking de manera eficiente
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Link
            href="/espacios"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group"
          >
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Ver Espacios
            </h2>
            <p className="text-gray-600">
              Explora los espacios disponibles para reservar
            </p>
          </Link>

          <Link
            href="/reservas"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group"
          >
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Mis Reservas
            </h2>
            <p className="text-gray-600">
              Gestiona y visualiza todas tus reservas existentes
            </p>
          </Link>

          <Link
            href="/reservas/nueva"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group"
          >
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
              <HomeIcon className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Nueva Reserva
            </h2>
            <p className="text-gray-600">
              Crea una nueva reserva para un espacio
            </p>
          </Link>

          <Link
            href="/admin"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group md:col-span-2 lg:col-span-1"
          >
            <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
              <Settings className="w-8 h-8 text-orange-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Panel de Administración
            </h2>
            <p className="text-gray-600">
              Dashboard en tiempo real con telemetría IoT
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
