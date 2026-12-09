import axios from 'axios';
import { ApiErrorResponse, ApiSuccessResponse } from '../types/auth';
import { BookingRecord, Destination, HotelStay, TourPackage } from '../types/travel';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api/v1';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly fieldErrors: Array<{ field?: string; message: string }>;

  constructor(
    status: number,
    message: string,
    fieldErrors: Array<{ field?: string; message: string }> = []
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function readCookie(name: string): string | null {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCookie('wl_csrf');
  if (existing) return existing;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/csrf-token`, {
      method: 'GET',
      credentials: 'include'
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccessResponse<{ csrfToken: string }>;
    return json.data?.csrfToken ?? readCookie('wl_csrf');
  } catch {
    return null;
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      config.headers.set('X-CSRF-Token', csrfToken);
    }
  }
  return config;
});

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
  } = {}
): Promise<ApiSuccessResponse<T>> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (method !== 'GET') {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: 'Unexpected server response'
  }))) as ApiSuccessResponse<T> | ApiErrorResponse;

  if (!response.ok || !payload.success) {
    const errPayload = payload as ApiErrorResponse;
    throw new ApiClientError(
      response.status,
      errPayload.message || 'Request failed',
      errPayload.errors || []
    );
  }

  return payload as ApiSuccessResponse<T>;
}

export const catalogApi = {
  async getDestinations(params?: {
    search?: string;
    region?: string;
    category?: string;
    sort?: string;
  }): Promise<Destination[]> {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.region) qs.set('region', params.region);
    if (params?.category) qs.set('category', params.category);
    if (params?.sort) qs.set('sort', params.sort);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const res = await apiRequest<Destination[]>(`/destinations${query}`);
    return res.data;
  },

  async getTours(category?: string): Promise<TourPackage[]> {
    const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    const res = await apiRequest<TourPackage[]>(`/tours${query}`);
    return res.data;
  },

  async getHotels(tier?: string): Promise<HotelStay[]> {
    const query = tier && tier !== 'All' ? `?tier=${encodeURIComponent(tier)}` : '';
    const res = await apiRequest<HotelStay[]>(`/hotels${query}`);
    return res.data;
  }
};

export const wishlistApi = {
  async getWishlist(): Promise<string[]> {
    const res = await apiRequest<string[]>('/wishlist');
    return res.data;
  },

  async toggleFavorite(destinationId: string): Promise<string[]> {
    const res = await apiRequest<string[]>(`/wishlist/${encodeURIComponent(destinationId)}`, {
      method: 'POST'
    });
    return res.data;
  }
};

export interface CreateDomainBookingPayload {
  type: 'DESTINATION' | 'TOUR' | 'HOTEL' | 'CUSTOM_ROUTE';
  itemId: string;
  stopIds?: string[];
  travelers: number;
  date: string;
  cabinClass?: 'Business' | 'First' | 'Private Jet';
  nights?: number;
}

export const bookingsApi = {
  async getBookings(): Promise<BookingRecord[]> {
    const res = await apiRequest<BookingRecord[]>('/bookings');
    return res.data;
  },

  async createBooking(payload: CreateDomainBookingPayload): Promise<BookingRecord> {
    const res = await apiRequest<BookingRecord>('/bookings', {
      method: 'POST',
      body: payload
    });
    return res.data;
  },

  async cancelBooking(id: string): Promise<BookingRecord> {
    const res = await apiRequest<BookingRecord>(`/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    return res.data;
  }
};

export const inquiriesApi = {
  async submitInquiry(payload: {
    type: 'CONTACT' | 'NEWSLETTER';
    name?: string;
    email: string;
    subject?: string;
    message?: string;
  }): Promise<string> {
    const res = await apiRequest<unknown>('/inquiries', {
      method: 'POST',
      body: payload
    });
    return res.message;
  }
};

export interface PaymentOrderResponse {
  orderId: string;
  amountCents: number;
  amountUsd: number;
  currency: string;
  keyId: string;
  bookingId: string;
  reference: string;
}

export const paymentsApi = {
  async createOrder(bookingId: string): Promise<PaymentOrderResponse> {
    const res = await apiRequest<PaymentOrderResponse>('/payments/create-order', {
      method: 'POST',
      body: { bookingId }
    });
    return res.data;
  },

  async verify(payload: {
    bookingId: string;
    orderId: string;
    paymentId: string;
    signature: string;
  }): Promise<{ bookingId: string; reference: string; paymentStatus: string }> {
    const res = await apiRequest<{
      bookingId: string;
      reference: string;
      paymentStatus: string;
    }>('/payments/verify', {
      method: 'POST',
      body: payload
    });
    return res.data;
  }
};

export interface AdminStats {
  totalUsers: number;
  totalBookings: number;
  paidRevenueUsd: number;
  openInquiries: number;
  activeDestinations: number;
}

export interface AdminBookingItem {
  _id: string;
  reference: string;
  title: string;
  totalUsd: number;
  status: 'CONFIRMED' | 'CANCELLED';
  paymentStatus: 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';
  user?: { name?: string; email?: string };
}

export interface AdminInquiryItem {
  _id: string;
  type: 'CONTACT' | 'NEWSLETTER';
  name?: string;
  email: string;
  subject?: string;
  message?: string;
  resolved: boolean;
}

export const adminApi = {
  async getStats(): Promise<AdminStats> {
    const res = await apiRequest<AdminStats>('/admin/stats');
    return res.data;
  },
  async getBookings(): Promise<AdminBookingItem[]> {
    const res = await apiRequest<AdminBookingItem[]>('/admin/bookings');
    return res.data;
  },
  async updateBookingStatus(
    id: string,
    payload: { status?: 'CONFIRMED' | 'CANCELLED'; paymentStatus?: 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED' }
  ): Promise<AdminBookingItem> {
    const res = await apiRequest<AdminBookingItem>(`/admin/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: payload
    });
    return res.data;
  },
  async getInquiries(): Promise<AdminInquiryItem[]> {
    const res = await apiRequest<AdminInquiryItem[]>('/admin/inquiries');
    return res.data;
  },
  async resolveInquiry(id: string, resolved = true): Promise<AdminInquiryItem> {
    const res = await apiRequest<AdminInquiryItem>(`/admin/inquiries/${encodeURIComponent(id)}/resolve`, {
      method: 'PATCH',
      body: { resolved }
    });
    return res.data;
  },
  async deactivateDestination(slug: string): Promise<void> {
    await apiRequest<unknown>(`/admin/destinations/${encodeURIComponent(slug)}`, {
      method: 'DELETE'
    });
  }
};
