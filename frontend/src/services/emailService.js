import api from './api';

export const emailService = {
  // Templates
  async listTemplates() {
    const response = await api.get('/email/templates');
    return response.data.data;
  },
  async createTemplate(payload) {
    const response = await api.post('/email/templates', payload);
    return response.data.data;
  },
  async updateTemplate(id, payload) {
    const response = await api.put(`/email/templates/${id}`, payload);
    return response.data.data;
  },
  async removeTemplate(id) {
    const response = await api.delete(`/email/templates/${id}`);
    return response.data;
  },
  async generateDraft(prospectId, tone) {
    const response = await api.post('/email/templates/generate-draft', { prospect_id: prospectId, tone });
    return response.data.data;
  },

  // Sequences
  async listSequences() {
    const response = await api.get('/email/sequences');
    return response.data.data;
  },
  async getSequence(id) {
    const response = await api.get(`/email/sequences/${id}`);
    return response.data.data;
  },
  async createSequence(name) {
    const response = await api.post('/email/sequences', { name });
    return response.data.data;
  },
  async updateSequence(id, payload) {
    const response = await api.put(`/email/sequences/${id}`, payload);
    return response.data.data;
  },
  async removeSequence(id) {
    const response = await api.delete(`/email/sequences/${id}`);
    return response.data;
  },
  async addStep(sequenceId, payload) {
    const response = await api.post(`/email/sequences/${sequenceId}/steps`, payload);
    return response.data.data;
  },
  async removeStep(sequenceId, stepId) {
    const response = await api.delete(`/email/sequences/${sequenceId}/steps/${stepId}`);
    return response.data;
  },
  async enroll(sequenceId, prospectIds) {
    const response = await api.post(`/email/sequences/${sequenceId}/enroll`, { prospect_ids: prospectIds });
    return response.data;
  },
  async pauseEnrollment(enrollmentId) {
    const response = await api.post(`/email/enrollments/${enrollmentId}/pause`);
    return response.data;
  },
  async resumeEnrollment(enrollmentId) {
    const response = await api.post(`/email/enrollments/${enrollmentId}/resume`);
    return response.data;
  },
  async markReplied(enrollmentId) {
    const response = await api.post(`/email/enrollments/${enrollmentId}/mark-replied`);
    return response.data;
  },

  // Sends
  async listSends(params = {}) {
    const response = await api.get('/email/sends', { params });
    return response.data;
  },
  async sendEmail(payload) {
    const response = await api.post('/email/sends', payload);
    return response.data.data;
  },
  async stats() {
    const response = await api.get('/email/sends/stats');
    return response.data;
  },
};
