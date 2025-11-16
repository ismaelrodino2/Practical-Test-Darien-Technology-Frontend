// Skeleton component for Space details page

export default function SpaceDetailsSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl animate-pulse">
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="h-8 bg-gray-200 rounded w-2/3 mb-2"></div>
          <div className="h-5 bg-gray-200 rounded w-1/3"></div>
        </div>
        <div className="h-6 bg-gray-200 rounded w-24"></div>
      </div>
      
      <div className="mb-6">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-3"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 bg-gray-200 rounded"></div>
          <div>
            <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
            <div className="h-5 bg-gray-200 rounded w-32"></div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 bg-gray-200 rounded"></div>
          <div>
            <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
            <div className="h-5 bg-gray-200 rounded w-40"></div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-3"></div>
        <div className="flex flex-wrap gap-3">
          <div className="h-8 bg-gray-200 rounded w-24"></div>
          <div className="h-8 bg-gray-200 rounded w-28"></div>
          <div className="h-8 bg-gray-200 rounded w-20"></div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-200">
        <div className="h-10 bg-gray-200 rounded w-48"></div>
      </div>
    </div>
  );
}

