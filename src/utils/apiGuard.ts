import { AxiosInstance } from 'axios';

export default function apiGuard(api: AxiosInstance) {
  // Attach token to every request
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers!['Authorization'] = `Bearer ${token}`;
    }
    return config;
  });

  // Catch 401 and redirect
  api.interceptors.response.use(
    (response) => response, // pass through success
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login'; // redirect to login page
      }
      return Promise.reject(error);
    }
  );
}


