// Server-side API functions for Next.js Server Components

import type { Space, Reservation, ReservationsResponse, ApiError } from '@/types';

// External backend base URL (Insomnia collection source of truth)
// Example: http://localhost:3009/api
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3009/api';
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

async function handleResponse<T>(response: Response): Promise<T> {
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
    return (await response.json()) as T;
  }

  return {} as T;
}

// GET /spaces
export async function getSpaces(): Promise<Space[]> {
  const res = await fetch(`${API_BASE_URL}/spaces`, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
    // Cache and ISR for server components
    next: { revalidate: 10 },
  });

  return handleResponse<Space[]>(res);
}

// GET /spaces/:id
export async function getSpaceById(id: string): Promise<Space> {
  const res = await fetch(`${API_BASE_URL}/spaces/${id}`, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
    next: { revalidate: 10 },
  });

  return handleResponse<Space>(res);
}

// GET /reservations
export async function getReservations(
  page: number = 1,
  pageSize: number = 10
): Promise<ReservationsResponse> {
  const searchParams = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  const url = `${API_BASE_URL}/reservations?${searchParams.toString()}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
    next: { tags: ['reservations'] },
  });

  const backend = await handleResponse<{
    data: Reservation[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    };
  }>(res);

  return {
    data: backend.data || [],
    pagination: {
      total: backend.pagination?.total || 0,
      page: backend.pagination?.page || 1,
      page_size: backend.pagination?.pageSize || 10,
      total_pages: backend.pagination?.totalPages || 0,
    },
  };
}

