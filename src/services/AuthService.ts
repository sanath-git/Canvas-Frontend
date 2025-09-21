import api from '../api/api';

class AuthService {
  async register(name: string, email: string, password: string) {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
    });
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await api.post('/auth/login', {
      email,
      password,
    });
    return response.data;
  }
}

export default new AuthService();
