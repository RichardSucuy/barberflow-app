const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function apiClient(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  post: (url: string, data?: any) => 
    apiClient(url, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),
  get: (url: string) => 
    apiClient(url, { method: 'GET' }),
};