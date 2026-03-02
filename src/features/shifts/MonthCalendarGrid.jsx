import { format } from 'date-fns';
import { ShiftCard } from './ShiftCard';
import {
  getMonthDays,
  groupShiftsByDate,
  formatDateKey,
  canEditShift,
  isSameMonth,
} from './shift.utils';

export function MonthCalendarGrid({
  monthStart,
  shifts,
  employeesMap,
  onEdit,
  onEmptyCellClick,
  onApprove,
  onCancel,
  currentUser,
}) {
  const days = getMonthDays(monthStart);
  const shiftsByDate = groupShiftsByDate(shifts);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-200">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div
            key={d}
            className="p-2 text-center text-xs font-medium text-slate-600 bg-slate-50 border-r last:border-r-0 border-slate-200"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const dateKey = formatDateKey(day);
          const dayShifts = shiftsByDate[dateKey] || [];
          const isCurrentMonth = isSameMonth(day, monthStart);
          return (
            <div
              key={dateKey}
              role="button"
              tabIndex={0}
              onClick={() => onEmptyCellClick?.(dateKey)}
              onKeyDown={(e) => e.key === 'Enter' && onEmptyCellClick?.(dateKey)}
              className={`min-h-[100px] p-2 border-r border-b border-slate-200 cursor-pointer hover:bg-slate-50 ${
                isCurrentMonth ? 'bg-white' : 'bg-slate-50/50'
              }`}
            >
              <span
                className={`text-sm font-medium ${isCurrentMonth ? 'text-slate-800' : 'text-slate-400'}`}
              >
                {format(day, 'd')}
              </span>
              <div className="mt-1 space-y-1" onClick={(e) => e.stopPropagation()}>
                {dayShifts.map((shift) => (
                  <ShiftCard
                    key={shift.id}
                    shift={shift}
                    employeeName={employeesMap?.[shift.employeeId]}
                    onClick={onEdit}
                    canEdit={canEditShift(shift, currentUser)}
                    isManager={currentUser?.role === "manager"}
                    onApprove={onApprove}
                    onCancel={onCancel}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
