import { HotelStay } from '../types/travel';
import { api, ApiEnvelope } from './api';

export async function fetchHotels(): Promise<HotelStay[]> {
  const res = await api.get<ApiEnvelope<HotelStay[]>>('/hotels', {
    params: { limit: 50 }
  });
  return res.data.data;
}
