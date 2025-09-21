export function getToken(): string | null {
  return localStorage.getItem('token');
}

export function getAuthHeaders(): { [key: string]: string } {
  const token = getToken();
  const headers: { [key: string]: string } = {
    'Content-Type': 'application/json',
  };
  if (token) {
    // backend expects Authorization Bearer token
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}
