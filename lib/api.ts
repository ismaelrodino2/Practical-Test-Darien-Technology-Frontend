// API service layer for Workspace Reservation Management System

import type {
  Space,
  Reservation,
  ReservationsResponse,
  TelemetryData,
  ApiError,
} from '@/types';

// External backend base URL (Insomnia collection source of truth)
// Example: http://localhost:3009/api
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3009/api';
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

interface RequestOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
}

class ApiClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        // Backend expects x-api-key as in Insomnia collection
        'x-api-key': this.apiKey,
        ...headers,
      },
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);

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

      // Handle empty responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }

      return {} as T;
    } catch (error: any) {
      if (error.status) {
        throw error; // Re-throw API errors
      }

      // Network or other errors
      throw {
        message: error.message || 'Network error. Please check your connection.',
        status: 0,
      } as ApiError;
    }
  }

  // GET /spaces
  async getSpaces(): Promise<Space[]> {
    return this.request<Space[]>('/spaces');
  }

  // GET /spaces/:id
  async getSpaceById(id: string): Promise<Space> {
    return this.request<Space>(`/spaces/${id}`);
  }

  // GET /reservations (with pagination)
  async getReservations(
    page: number = 1,
    pageSize: number = 10
  ): Promise<ReservationsResponse> {
    const backend = await this.request<{
      data: Reservation[];
      meta: {
        total: number;
        page: number;
        pageSize: number;
        totalPages: number;
      };
    }>(`/reservations?page=${page}&pageSize=${pageSize}`);

    return {
      data: backend.data,
      pagination: {
        total: backend.meta.total,
        page: backend.meta.page,
        page_size: backend.meta.pageSize,
        total_pages: backend.meta.totalPages,
      },
    };
  }

  // GET /reservations/:id
  async getReservationById(id: string): Promise<Reservation> {
    return this.request<Reservation>(`/reservations/${id}`);
  }

  // POST /reservations
  async createReservation(reservation: {
    spaceId: string;
    locationId: string;
    clientEmail: string;
    reservationAt: string;
    startsAt: string;
    endsAt: string;
  }): Promise<Reservation> {
    return this.request<Reservation>('/reservations', {
      method: 'POST',
      body: reservation,
    });
  }

  // DELETE /reservations/:id
  async deleteReservation(id: string): Promise<void> {
    return this.request<void>(`/reservations/${id}`, {
      method: 'DELETE',
    });
  }

  // GET /telemetry (for admin dashboard)
  async getTelemetry(espacioId?: string): Promise<TelemetryData[]> {
    const endpoint = espacioId 
      ? `/telemetry?espacio_id=${espacioId}` 
      : '/telemetry';
    return this.request<TelemetryData[]>(endpoint);
  }

  // PUT /api/device/:officeId/desired?siteId=:siteId
  async updateDesiredParameters(
    officeId: string,
    siteId: string,
    parameters: { samplingIntervalSec?: number; co2_alert_threshold?: number }
  ): Promise<void> {
    return this.request<void>(`/device/${officeId}/desired?siteId=${siteId}`, {
      method: 'PUT',
      body: parameters,
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient(API_BASE_URL, API_KEY);

