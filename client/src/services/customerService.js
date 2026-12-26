import { API } from './api';

async function customerRequest(path, options = {}) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Please log in first.');
  }

  const response = await fetch(`${API}/customer/profile${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Customer request failed.');
  }

  return data;
}

export function getProfile() {
  return customerRequest('');
}

export function updateProfile(profile) {
  return customerRequest('', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export function changePassword(currentPassword, newPassword) {
  return customerRequest('/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}
