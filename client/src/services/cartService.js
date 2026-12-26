import { API } from './api';

async function cartRequest(path, options = {}) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Please log in to use your cart.');
  }

  const response = await fetch(`${API}/cart${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Cart request failed');
  }

  return data;
}

export function getCart() {
  return cartRequest('');
}

export function addToCart(bookId, quantity = 1) {
  return cartRequest('/items', {
    method: 'POST',
    body: JSON.stringify({ bookId, quantity }),
  });
}

export function updateCartItem(bookId, quantity) {
  return cartRequest(`/items/${bookId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(bookId) {
  return cartRequest(`/items/${bookId}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return cartRequest('', {
    method: 'DELETE',
  });
}