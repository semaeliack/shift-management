import { format, parseISO } from 'date-fns';
import { formatShiftTime, SHIFT_STATUS } from './shift.utils';

const statusLabels = {
  [SHIFT_STATUS.DRAFT]: 'Draft',
  [SHIFT_STATUS.APPROVED]: 'Onaylı',
  [SHIFT_STATUS.CANCELLED]: 'İptal',
};

function getRowClassName(status) {
  if (status === SHIFT_STATUS.APPROVED) return 'bg-green-50';
  if (status === SHIFT_STATUS.CANCELLED) return 'bg-red-50';
  if (status === SHIFT_STATUS.DRAFT) return 'bg-slate-200';
  return '';
}

export function ShiftListTable({
  shifts = [],
  employeesMap = {},
  onEdit,
  onApprove,
  onCancel,
  currentUser,
  canEditShift,
}) {
  const sorted = [...shifts].sort((a, b) => {
    const d = (a.date || '').localeCompare(b.date || '');
    if (d !== 0) return d;
    const [aH, aM] = (a.startTime || '00:00').split(':').map(Number);
    const [bH, bM] = (b.startTime || '00:00').split(':').map(Number);
    return (aH * 60 + aM) - (bH * 60 + bM);
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Date</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Employee</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Start</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">End</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Status</th>
              {currentUser?.role === 'manager' && (
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-700">Action</th>
              )}
            </tr>
          </thead>
          <tbody>
            {sorted.map((shift) => {
              const canEdit = canEditShift?.(shift, currentUser) ?? false;
              return (
                <tr
                  key={shift.id}
                  className={`border-b border-slate-100 last:border-b-0 ${getRowClassName(shift.status)}`}
                >
                  <td className="px-4 py-3 text-sm text-slate-800">
                    {shift.date
                      ? format(typeof shift.date === 'string' ? parseISO(shift.date) : shift.date, 'dd MMM yyyy')
                      : '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-800">
                    {employeesMap[shift.employeeId] || shift.employeeId}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-800">{shift.startTime || '-'}</td>
                  <td className="px-4 py-3 text-sm text-slate-800">{shift.endTime || '-'}</td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`font-medium ${
                        shift.status === SHIFT_STATUS.APPROVED
                          ? 'text-green-700'
                          : shift.status === SHIFT_STATUS.CANCELLED
                            ? 'text-red-700'
                            : shift.status === SHIFT_STATUS.DRAFT
                              ? 'text-slate-700'
                              : 'text-slate-600'
                      }`}
                    >
                      {statusLabels[shift.status] || shift.status || '-'}
                    </span>
                  </td>
                  {currentUser?.role === 'manager' && (
                    <td className="px-4 py-3">
                      {shift.status === SHIFT_STATUS.DRAFT && onApprove && onCancel ? (
                        <span className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onApprove(shift)}
                            className="text-sm text-green-600 hover:text-green-700 font-medium"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onCancel(shift)}
                            className="text-sm text-red-600 hover:text-red-700 font-medium"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : canEdit ? (
                        <button
                          type="button"
                          onClick={() => onEdit?.(shift)}
                          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                        >
                          Edit
                        </button>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {sorted.length === 0 && (
        <div className="px-6 py-12 text-center text-slate-500">No shifts to display.</div>
      )}
    </div>
  );
}
