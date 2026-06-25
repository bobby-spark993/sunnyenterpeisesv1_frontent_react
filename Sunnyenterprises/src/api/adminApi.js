import api from './axiosConfig';

const BASE = '/admin/users';

const adminApi = {
  getActive: (page = 0, size = 10) => api.get(BASE, { params: { page, size } }),
  getAll: (page = 0, size = 10) => api.get(`${BASE}/all`, { params: { page, size } }),
  getDeleted: (page = 0, size = 10) => api.get(`${BASE}/deleted`, { params: { page, size } }),
  getById: (id) => api.get(`${BASE}/${id}`),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  softDelete: (id) => api.delete(`${BASE}/${id}`),
  hardDelete: (id) => api.delete(`${BASE}/${id}/hard`),
  restore: (id) => api.patch(`${BASE}/${id}/restore`),
};

export default adminApi;
