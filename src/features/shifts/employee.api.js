import { apiClient } from '../../shared/api';

export const employeeApi = {
  getAll: () => apiClient.get('/employees'),
};
