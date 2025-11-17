// Loading state for reservations list page

import ReservationCardSkeleton from '@/components/ReservationCardSkeleton';

export default function ReservationsLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="h-9 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
          <div className="h-5 bg-gray-200 rounded w-64 animate-pulse"></div>
        </div>
        <div className="h-10 bg-gray-200 rounded w-40 animate-pulse"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <ReservationCardSkeleton key={i} />
        ))}
      </div>

      <div className="flex items-center justify-between bg-white rounded-lg shadow-md p-4 animate-pulse">
        <div className="h-5 bg-gray-200 rounded w-48"></div>
        <div className="flex items-center gap-2">
          <div className="h-9 bg-gray-200 rounded w-24"></div>
          <div className="h-9 bg-gray-200 rounded w-32"></div>
          <div className="h-9 bg-gray-200 rounded w-24"></div>
        </div>
      </div>
    </div>
  );
}

