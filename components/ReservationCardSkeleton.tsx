// Skeleton component for ReservationCard

export default function ReservationCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="h-5 bg-gray-200 rounded w-2/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="h-5 w-5 bg-gray-200 rounded"></div>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <div className="h-4 w-4 bg-gray-200 rounded mt-0.5"></div>
          <div className="h-4 bg-gray-200 rounded w-40"></div>
        </div>
        <div className="flex items-start gap-2">
          <div className="h-4 w-4 bg-gray-200 rounded mt-0.5"></div>
          <div className="h-4 bg-gray-200 rounded w-48"></div>
        </div>
        <div className="flex items-start gap-2">
          <div className="h-4 w-4 bg-gray-200 rounded mt-0.5"></div>
          <div className="h-4 bg-gray-200 rounded w-32"></div>
        </div>
        <div className="flex items-start gap-2">
          <div className="h-4 w-4 bg-gray-200 rounded mt-0.5"></div>
          <div className="h-4 bg-gray-200 rounded w-48"></div>
        </div>
      </div>
    </div>
  );
}

