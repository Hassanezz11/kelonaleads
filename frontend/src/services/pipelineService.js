import api from './api';

export const pipelineService = {
  async list() {
    const response = await api.get('/pipelines');
    return response.data.data;
  },

  async create(name) {
    const response = await api.post('/pipelines', { name });
    return response.data.data;
  },

  async storeStage(pipelineId, payload) {
    const response = await api.post(`/pipelines/${pipelineId}/stages`, payload);
    return response.data.data;
  },

  async updateStage(pipelineId, stageId, payload) {
    const response = await api.put(`/pipelines/${pipelineId}/stages/${stageId}`, payload);
    return response.data.data;
  },

  async destroyStage(pipelineId, stageId) {
    const response = await api.delete(`/pipelines/${pipelineId}/stages/${stageId}`);
    return response.data;
  },

  async reorderStages(pipelineId, stageIds) {
    const response = await api.post(`/pipelines/${pipelineId}/stages/reorder`, { stage_ids: stageIds });
    return response.data.data;
  },
};
