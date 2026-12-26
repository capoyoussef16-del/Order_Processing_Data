import { API } from './api';

export async function login(email, password) {
  const response = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Login failed');
  }

  if (data.user.role !== 'customer') {
    throw new Error('This login page is for customers only.');
  }

  localStorage.setItem('token', data.user.token);
  localStorage.setItem('user', JSON.stringify(data.user));

  return data.user;
}

export async function register(userData) {
  const response = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Registration failed');
  }

  return data;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}