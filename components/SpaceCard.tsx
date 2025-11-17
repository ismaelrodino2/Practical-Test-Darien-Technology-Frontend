// Space card component for displaying space information

'use client';

import Link from 'next/link';
import { Users, MapPin } from 'lucide-react';
import type { Space } from '@/types';

interface SpaceCardProps {
  space: Space;
}

export default function SpaceCard({ space }: SpaceCardProps) {
  return (
    <Link
      href={`/spaces/${space.id}`}
      className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-semibold text-gray-900">{space.name}</h3>
      </div>

      {space.description && (
        <p className="text-gray-600 mb-4 line-clamp-2">{space.description}</p>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          <span>{space.capacity} {space.capacity === 1 ? 'person' : 'people'}</span>
        </div>
        {space.reference && (
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{space.reference}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

