// Reservation card component for displaying reservation information

'use client';

import { Calendar, Clock, Mail, Trash2 } from 'lucide-react';
import type { Reservation } from '@/types';

interface ReservationCardProps {
  reservation: Reservation;
  onDelete?: (id: string) => void;
  deleting?: boolean;
}

export default function ReservationCard({
  reservation,
  onDelete,
  deleting = false,
}: ReservationCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {reservation.space?.name || `Reservation #${reservation.id.slice(0, 8)}`}
          </h3>
        </div>
        {onDelete && (
          <button
            onClick={() => onDelete(reservation.id)}
            disabled={deleting}
            className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Delete reservation"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-2 text-sm">
          <Calendar className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
          <div>
            <p className="text-gray-600">
              {formatDate(reservation.startsAt)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 text-sm">
          <Clock className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
          <div>
            <p className="text-gray-600">
              {formatTime(reservation.startsAt)} - {formatTime(reservation.endsAt)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 text-sm">
          <Mail className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0" />
          <div>
            <p className="text-gray-600">{reservation.clientEmail}</p>
          </div>
        </div>
      </div>
    </div>
  );
}


