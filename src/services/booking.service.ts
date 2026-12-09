import { BookingRecord } from '../types/travel';
import { api, ApiEnvelope } from './api';

export interface CreateBookingPayload {
  bookingType: 'DESTINATION' | 'TOUR' | 'HOTEL' | 'CUSTOM_ROUTE';
  itemSlug?: string;
  stopSlugs?: string[];
  cabinClass?: 'Business' | 'First' | 'Private Jet';
  nights?: number;
  travelers: number;
  date: string;
}

export async function fetchMyBookings(): Promise<BookingRecord[]> {
  const res = await api.get<ApiEnvelope<BookingRecord[]>>('/bookings');
  return res.data.data;
}

export async function createBookingRequest(
  payload: CreateBookingPayload
): Promise<BookingRecord> {
  const res = await api.post<ApiEnvelope<BookingRecord>>('/bookings', payload);
  return res.data.data;
}

export async function cancelBookingRequest(id: string): Promise<BookingRecord> {
  const res = await api.patch<ApiEnvelope<BookingRecord>>(`/bookings/${id}/cancel`);
  return res.data.data;
}
