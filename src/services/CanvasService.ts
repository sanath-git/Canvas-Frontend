import api from '../api/api';

class CanvasService {

  /**
   * Get canvases for the current authenticated owner or by owner id.
   * @param ownerId optional owner id to filter by
   */
  async getByOwner() {
    const response = await api.get('/canvas');
    return response.data;
  }

  /**
   * Get a single canvas by its id
   * @param id canvas document id
   */
  async getById(id: string) {
    const response = await api.get(`/canvas/${id}`);
    return response.data;
  }

  /**
   * Create a new canvas document and return the created resource
   * @param payload optional initial canvas payload
   */
  async create(payload: { name?: string; width?: number; height?: number; elements?: any[]; image?: string } = {}) {
    const body = {
      name: payload.name || 'Untitled',
      width: payload.width || 1080,
      height: payload.height || 1080,
      elements: payload.elements || [],
      image: payload.image || '',
    };
    const response = await api.post('/canvas', body);
    return response.data;
  }

  async update(id:string, payload: { name?: string; width?: number; height?: number; elements?: any[]; image?: string } = {}) {
    const body = {
      name: payload.name,
      width: payload.width || 1080,
      height: payload.height || 1080,
      elements: payload.elements || [],
      image: payload.image || '',
    };
    const response = await api.put(`/canvas/${id}`, body);
    return response.data;
  }

}

export default new CanvasService();
