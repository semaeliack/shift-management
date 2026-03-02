import { apiClient } from '../../shared/api';

const SHIFTS_ENDPOINT = '/shifts';

export const shiftApi = {
  getAll: () => apiClient.get(SHIFTS_ENDPOINT),
  getById: (id) => apiClient.get(`${SHIFTS_ENDPOINT}/${id}`),
  create: (data) => apiClient.post(SHIFTS_ENDPOINT, data),
  update: (id, data) => apiClient.patch(`${SHIFTS_ENDPOINT}/${id}`, data),
  delete: (id) => apiClient.delete(`${SHIFTS_ENDPOINT}/${id}`),
};
