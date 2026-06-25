import api from './axiosConfig';

const BASE = '/companies';

const companyApi = {
  getAllActive: () => api.get(BASE),

  getById: (id) => api.get(`${BASE}/${id}`),

  getAllIncludingDeleted: () => api.get(`${BASE}/all-including-deleted`),

  create: (data, imageFile) => {
    const fd = new FormData();
    fd.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    if (imageFile) fd.append('image', imageFile);
    return api.post(BASE, fd);
  },

  update: (id, payload) => api.put(`${BASE}/${id}`, payload),

  updateImage: (id, imageFile) => {
    const fd = new FormData();
    fd.append('image', imageFile);
    return api.patch(`${BASE}/${id}/image`, fd);
  },

  toggleStatus: (id) => api.patch(`${BASE}/${id}/toggle-status`),

  softDelete: (id) => api.delete(`${BASE}/${id}`),

  hardDelete: (id) => api.delete(`${BASE}/${id}/hard`),

  restore: (id) => api.patch(`${BASE}/${id}/restore`),
};

export default companyApi;
