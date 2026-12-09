import { api, ApiEnvelope } from './api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export async function loginRequest(email: string, password: string): Promise<AuthUser> {
  const res = await api.post<ApiEnvelope<{ user: AuthUser }>>('/auth/login', { email, password });
  return res.data.data.user;
}

export async function registerRequest(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const res = await api.post<ApiEnvelope<{ user: AuthUser }>>('/auth/register', {
    name,
    email,
    password
  });
  return res.data.data.user;
}

export async function fetchMeRequest(): Promise<AuthUser | null> {
  try {
    const res = await api.get<ApiEnvelope<{ user: AuthUser }>>('/auth/me');
    return res.data.data.user;
  } catch {
    return null;
  }
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}
