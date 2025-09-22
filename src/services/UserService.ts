import api from '../api/api';

export interface UserSummary {
  id: string;
  name: string;
  avatarUrl?: string;
}

const UserService = {
  async search(query?: string): Promise<UserSummary[]> {
    const params = query ? { q: query } : {};
    const { data } = await api.get('/users', { params });
    return data as UserSummary[];
  }
};

export default UserService;


