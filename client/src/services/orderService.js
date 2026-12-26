import { API } from './api';

async function request(path, options) {
  const res = await fetch(`${API}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const getOrders = async () => (await request('/publisher-orders')).items;
export const receiveOrder = (id) =>
  request(`/publisher-orders/${id}/receive`, { method: 'POST' });
export const getOrder = (id) => request(`/publisher-orders/${id}`);