import api from './api';

export const prospectService = {
  async list(params = {}) {
    const response = await api.get('/prospects', { params });
    return response.data;
  },

  async get(id) {
    const response = await api.get(`/prospects/${id}`);
    return response.data.data;
  },

  async create(payload) {
    const response = await api.post('/prospects', payload);
    return response.data.data;
  },

  async update(id, payload) {
    const response = await api.put(`/prospects/${id}`, payload);
    return response.data.data;
  },

  async remove(id) {
    const response = await api.delete(`/prospects/${id}`);
    return response.data;
  },

  async bulkDelete(ids) {
    const response = await api.post('/prospects/bulk-delete', { ids });
    return response.data;
  },

  async bulkUpdateStage(ids, stage) {
    const response = await api.post('/prospects/bulk-stage', { ids, stage });
    return response.data;
  },

  async scrape(payload) {
    const response = await api.post('/prospects/scrape', payload);
    return response.data;
  },

  async export(params = {}) {
    const format = params.format === 'xlsx' ? 'xlsx' : 'csv';
    const response = await api.get('/prospects/export', { params, responseType: 'blob' });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `prospects-export-${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
