import { api, ApiEnvelope } from './api';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function submitContactBrief(payload: ContactPayload): Promise<string> {
  const res = await api.post<ApiEnvelope<{ id: string }>>('/contact', payload);
  return res.data.message;
}

export async function subscribeNewsletterRequest(email: string): Promise<string> {
  const res = await api.post<ApiEnvelope<{ email: string }>>('/newsletter/subscribe', { email });
  return res.data.message;
}
