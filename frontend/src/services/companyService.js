import api from './api';

export const companyService = {
  async list(params = {}) {
    const response = await api.get('/companies', { params });
    return response.data;
  },

  async get(id) {
    const response = await api.get(`/companies/${id}`);
    return response.data.data;
  },

  async create(payload) {
    const response = await api.post('/companies', payload);
    return response.data.data;
  },

  async update(id, payload) {
    const response = await api.put(`/companies/${id}`, payload);
    return response.data.data;
  },

  async remove(id) {
    const response = await api.delete(`/companies/${id}`);
    return response.data;
  },
};
