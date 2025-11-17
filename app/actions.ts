'use server';

import { revalidateTag } from 'next/cache';
import type { Reservation, ApiError, Space } from '@/types';

// Server-side API configuration (not exposed to client)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3009/api';
const API_KEY = process.env.API_KEY || '';

async function serverRequest<T>(
  endpoint: string,
  options: { method?: string; body?: any } = {}
): Promise<T> {
  const { method = 'GET', body } = options;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      message: response.statusText,
    }));

    const error: ApiError = {
      message: errorData.message || `HTTP Error: ${response.status}`,
      status: response.status,
      details: errorData,
    };

    throw error;
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }

  return {} as T;
}

export async function revalidateReservations() {
  revalidateTag('reservations', 'max');
}

export async function createReservationAction(data: {
  spaceId: string;
  locationId: string;
  clientEmail: string;
  reservationAt: string;
  startsAt: string;
  endsAt: string;
}): Promise<{ success: true; reservation: Reservation } | { success: false; error: ApiError }> {
  try {
    const reservation = await serverRequest<Reservation>('/reservations', {
      method: 'POST',
      body: data,
    });
    
    await revalidateReservations();
    
    return { success: true, reservation };
  } catch (error: any) {
    return {
      success: false,
      error: {
        message: error.message || 'Failed to create reservation',
        status: error.status || 500,
        details: error.details,
      },
    };
  }
}

export async function deleteReservationAction(
  id: string
): Promise<{ success: true } | { success: false; error: ApiError }> {
  try {
    await serverRequest<void>(`/reservations/${id}`, {
      method: 'DELETE',
    });
    
    await revalidateReservations();
    
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: {
        message: error.message || 'Failed to delete reservation',
        status: error.status || 500,
        details: error.details,
      },
    };
  }
}

export async function updateDesiredParametersAction(
  officeId: string,
  siteId: string,
  parameters: { samplingIntervalSec?: number; co2_alert_threshold?: number }
): Promise<{ success: true } | { success: false; error: ApiError }> {
  try {
    await serverRequest<void>(`/device/${officeId}/desired?siteId=${siteId}`, {
      method: 'PUT',
      body: parameters,
    });
    
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: {
        message: error.message || 'Failed to update device parameters',
        status: error.status || 500,
        details: error.details,
      },
    };
  }
}

export async function getSpacesAction(): Promise<{ success: true; spaces: Space[] } | { success: false; error: ApiError }> {
  try {
    const spaces = await serverRequest<Space[]>('/spaces');
    return { success: true, spaces };
  } catch (error: any) {
    return {
      success: false,
      error: {
        message: error.message || 'Failed to fetch spaces',
        status: error.status || 500,
        details: error.details,
      },
    };
  }
}


