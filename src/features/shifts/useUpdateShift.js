import { useMutation, useQueryClient } from '@tanstack/react-query';
import { shiftApi } from './shift.api';
import { SHIFTS_QUERY_KEY } from './useShifts';

export function useUpdateShift() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => shiftApi.update(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: SHIFTS_QUERY_KEY });
      const previous = queryClient.getQueryData(SHIFTS_QUERY_KEY);
      queryClient.setQueryData(SHIFTS_QUERY_KEY, (old = []) =>
        old.map((s) => (String(s.id) === String(id) ? { ...s, ...data } : s))
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(SHIFTS_QUERY_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: SHIFTS_QUERY_KEY });
    },
  });
}
