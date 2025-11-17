// Types aligned with the external backend described in the Insomnia collection

export interface Space {
  id: string;
  locationId: string;
  name: string;
  reference?: string;
  capacity: number;
  description?: string;
}

export interface Reservation {
  id: string;
  spaceId: string;
  locationId: string;
  clientEmail: string;
  reservationAt: string;
  startsAt: string;
  endsAt: string;
  space?: Space; // When backend returns expanded space
}

export interface ReservationsResponse {
  data: Reservation[];
  pagination: {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };
}

export interface TelemetryData {
  spaceId?: string; // Deprecated, use siteId and officeId
  siteId: string;
  officeId: string;
  timestamp: string;
  temperature?: number;
  humidity?: number;
  occupancy?: boolean | number;
  luminosity?: number;
  noise?: number;
  co2?: number;
  power?: number;
}

export interface Alert {
  id: string;
  officeId: string;
  kind: string;
  status: 'OPEN' | 'RESOLVED';
  startedAt: string;
  resolvedAt: string | null;
  metaJson?: {
    co2_ppm?: number;
    threshold?: number;
    occupancy?: number;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AlertMessage {
  type: 'alert_opened' | 'alert_resolved';
  officeId: string;
  kind: string;
  alert: Alert;
}

export interface DesiredParameters {
  samplingIntervalSec?: number;
  co2_alert_threshold?: number;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: any;
}

