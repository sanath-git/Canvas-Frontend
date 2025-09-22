// src/api/api.ts
import axios from 'axios';
import attachApiGuard from '../utils/apiGuard';

const API_URL = 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    "Cache-Control": "no-cache", // force revalidation
  },
});

// Attach the guard
attachApiGuard(api);

export default api;
