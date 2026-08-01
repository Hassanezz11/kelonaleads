import api from './api';

export const tagService = {
  async list() {
    const response = await api.get('/tags');
    return response.data.data;
  },
};
