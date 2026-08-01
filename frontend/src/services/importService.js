import api from './api';

export const importService = {
  async preview(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/prospects/import/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async import({ importId, mapping, defaultSource }) {
    const response = await api.post('/prospects/import', {
      import_id: importId,
      mapping,
      default_source: defaultSource,
    });
    return response.data;
  },
};
