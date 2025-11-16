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
  spaceId: string;
  timestamp: string;
  temperature?: number;
  humidity?: number;
  occupancy?: boolean | number;
  luminosity?: number;
  noise?: number;
  co2?: number;
  power?: number;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: any;
}

