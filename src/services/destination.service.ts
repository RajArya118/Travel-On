import { Destination } from '../types/travel';
import { api, ApiEnvelope } from './api';

export async function fetchDestinations(): Promise<Destination[]> {
  const res = await api.get<ApiEnvelope<Destination[]>>('/destinations', {
    params: { limit: 50 }
  });
  return res.data.data;
}
