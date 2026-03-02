import { useMutation, useQueryClient } from '@tanstack/react-query';
import { shiftApi } from './shift.api';
import { SHIFTS_QUERY_KEY } from './useShifts';

export function useDeleteShift() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => shiftApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHIFTS_QUERY_KEY });
    },
  });
}
