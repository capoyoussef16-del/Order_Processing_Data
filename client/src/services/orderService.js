
import { API } from './api';

async function orderRequest(path, options = {}) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Please log in first.');
  }

  const response = await fetch(`${API}/publisher-orders${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Publisher order request failed.');
  }

  return data;
}

export function getOrders() {
  return orderRequest('').then((data) => data.items);
}

export function getOrder(orderId) {
  return orderRequest(`/${orderId}`);
}

export function receiveOrder(orderId) {
  return orderRequest(`/${orderId}/receive`, {
    method: 'POST',
  });
}
