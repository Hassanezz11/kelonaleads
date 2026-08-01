import api from './api';

export const dealService = {
  async list(params = {}) {
    const response = await api.get('/deals', { params });
    return response.data.data;
  },

  async get(id) {
    const response = await api.get(`/deals/${id}`);
    return response.data.data;
  },

  async create(payload) {
    const response = await api.post('/deals', payload);
    return response.data.data;
  },

  async update(id, payload) {
    const response = await api.put(`/deals/${id}`, payload);
    return response.data.data;
  },

  async remove(id) {
    const response = await api.delete(`/deals/${id}`);
    return response.data;
  },

  async move(id, stageId) {
    const response = await api.post(`/deals/${id}/move`, { stage_id: stageId });
    return response.data.data;
  },

  async forecast(pipelineId) {
    const response = await api.get('/deals/forecast', { params: { pipeline_id: pipelineId } });
    return response.data;
  },
};
