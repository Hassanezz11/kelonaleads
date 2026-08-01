import api from './api';

export const mfaService = {
  async status() {
    const res = await api.get('/mfa/status');
    return res.data;
  },
  async setup() {
    const res = await api.post('/mfa/setup');
    return res.data;
  },
  async confirm(code) {
    const res = await api.post('/mfa/confirm', { code });
    return res.data;
  },
  async disable(password) {
    const res = await api.post('/mfa/disable', { password });
    return res.data;
  },
};

export const apiKeyService = {
  async list() {
    const res = await api.get('/api-keys');
    return res.data.data;
  },
  async create(name) {
    const res = await api.post('/api-keys', { name });
    return res.data;
  },
  async revoke(id) {
    const res = await api.delete(`/api-keys/${id}`);
    return res.data;
  },
};

export const userManagementService = {
  async list() {
    const res = await api.get('/users');
    return res.data.data;
  },
  async pending() {
    const res = await api.get('/users/pending');
    return res.data.data;
  },
  async create(payload) {
    const res = await api.post('/users', payload);
    return res.data.data;
  },
  async approve(id) {
    const res = await api.post(`/users/${id}/approve`);
    return res.data;
  },
  async update(id, payload) {
    const res = await api.put(`/users/${id}`, payload);
    return res.data.data;
  },
  // Rejects the account if it's still pending approval, otherwise deactivates it.
  async remove(id) {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },
  async reactivate(id) {
    const res = await api.post(`/users/${id}/reactivate`);
    return res.data;
  },
};
