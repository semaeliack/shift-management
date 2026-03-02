import { useQuery } from '@tanstack/react-query';
import { employeeApi } from './employee.api';

export const EMPLOYEES_QUERY_KEY = ['employees'];

export function useEmployees() {
  return useQuery({
    queryKey: EMPLOYEES_QUERY_KEY,
    queryFn: async () => {
      const { data } = await employeeApi.getAll();
      return data || [];
    },
  });
}
