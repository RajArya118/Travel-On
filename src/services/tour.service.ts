import { TourPackage } from '../types/travel';
import { api, ApiEnvelope } from './api';

export async function fetchTours(): Promise<TourPackage[]> {
  const res = await api.get<ApiEnvelope<TourPackage[]>>('/tours', {
    params: { limit: 50 }
  });
  return res.data.data;
}
