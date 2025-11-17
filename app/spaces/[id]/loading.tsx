// Loading state for space details page

import SpaceDetailsSkeleton from '@/components/SpaceDetailsSkeleton';

export default function SpaceDetailsLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="h-6 bg-gray-200 rounded w-32 mb-6 animate-pulse"></div>
      <SpaceDetailsSkeleton />
    </div>
  );
}

