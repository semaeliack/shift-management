import { useQuery } from '@tanstack/react-query';
import { shiftApi } from './shift.api';

export const SHIFTS_QUERY_KEY = ['shifts'];

export function useShifts() {
  return useQuery({
    queryKey: SHIFTS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await shiftApi.getAll();
      return data;
    },
  });
}
