// Home page with navigation - Server Component

import Link from 'next/link';
import { Calendar, MapPin, Settings, Home as HomeIcon } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Reservation Management System
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Manage coworking space reservations efficiently
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Link
            href="/spaces"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group"
          >
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              View Spaces
            </h2>
            <p className="text-gray-600">
              Explore available spaces to reserve
            </p>
          </Link>

          <Link
            href="/reservations"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group"
          >
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              My Reservations
            </h2>
            <p className="text-gray-600">
              Manage and view all your existing reservations
            </p>
          </Link>

          <Link
            href="/reservations/new"
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group"
          >
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
              <HomeIcon className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              New Reservation
            </h2>
            <p className="text-gray-600">
              Create a new reservation for a space
            </p>
          </Link>

          <Link
            href="/admin"
            prefetch={false}
            className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group md:col-span-2 lg:col-span-1"
          >
            <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
              <Settings className="w-8 h-8 text-orange-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Admin Dashboard
            </h2>
            <p className="text-gray-600">
              Real-time dashboard with IoT telemetry
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
