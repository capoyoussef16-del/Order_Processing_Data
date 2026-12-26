
import { API } from './api';

export async function checkout(paymentMethod, card = {}) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Please log in before checking out.');
  }

  const response = await fetch(`${API}/orders/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ paymentMethod, ...card }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Checkout failed.');
  }

  return data;
}
