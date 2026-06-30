import api from './axiosConfig';

const BASE = '/products';

const productApi = {
  getAll: () => api.get(BASE),

  getById: (id) => api.get(`${BASE}/${id}`),

  getAllIncludingDeleted: () => api.get(`${BASE}/all-including-deleted`),

  getActive: () => api.get(`${BASE}/active`),

  getByCompany: (companyId) => api.get(`${BASE}/company/${companyId}`),

  search: (keyword) => api.get(`${BASE}/search`, { params: { keyword } }),

  filterByHp: (min, max) =>
    api.get(`${BASE}/filter/hp`, { params: { min, max } }),

  filterByPrice: (min, max) =>
    api.get(`${BASE}/filter/price`, { params: { min, max } }),

  create: (data, imageFile) => {
    const fd = new FormData();
    fd.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    if (imageFile) fd.append('image', imageFile);
    return api.post(BASE, fd);
  },

  update: (id, data, imageFile) => {
    const fd = new FormData();
    fd.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    if (imageFile) fd.append('image', imageFile);
    return api.put(`${BASE}/${id}`, fd);
  },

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

export default productApi;
