
import { API } from './api';

async function orderRequest(path) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Please log in to view your orders.');
  }

  const response = await fetch(`${API}/orders${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Failed to retrieve orders.');
  }

  return data;
}

export function getOrders() {
  return orderRequest('');
}

export function getOrderDetails(orderId) {
  return orderRequest(`/${orderId}`);
}
