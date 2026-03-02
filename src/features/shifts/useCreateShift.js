import { useMutation, useQueryClient } from '@tanstack/react-query';
import { shiftApi } from './shift.api';
import { SHIFTS_QUERY_KEY } from './useShifts';

export function useCreateShift() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => shiftApi.create(data),
    onMutate: async (newShift) => {
      await queryClient.cancelQueries({ queryKey: SHIFTS_QUERY_KEY });

      const previous = queryClient.getQueryData(SHIFTS_QUERY_KEY);

      const tempId = crypto.randomUUID ? crypto.randomUUID() : `temp-${Date.now()}`;

      const optimistic = { ...newShift, id: tempId };

      queryClient.setQueryData(SHIFTS_QUERY_KEY, (old) => {
        const list = Array.isArray(old) ? old : [];
        return [...list, optimistic];
      });

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(SHIFTS_QUERY_KEY, context.previous);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHIFTS_QUERY_KEY });
    },
  });
}