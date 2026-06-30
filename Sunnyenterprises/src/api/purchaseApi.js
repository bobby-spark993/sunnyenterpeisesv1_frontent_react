import api from './axiosConfig';

const BASE = '/admin/purchase';

const purchaseApi = {
  createPurchase: (data) => api.post(BASE, data),

  getAllPurchases: () => api.get(BASE),

  getPurchaseById: (id) => api.get(`${BASE}/${id}`),

  getPurchasesByCompany: (companyId) => api.get(`${BASE}/company/${companyId}`),

  updatePurchase: (id, data) => api.put(`${BASE}/${id}`, data),

  deletePurchase: (id) => api.delete(`${BASE}/${id}`),

  downloadExcel: (companyId) => {
    const params = companyId ? { companyId } : {};
    return api.get(`${BASE}/export/excel`, { params, responseType: 'blob' });
  },
};

export default purchaseApi;
