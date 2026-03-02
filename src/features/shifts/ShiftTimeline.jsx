import { format, parseISO } from 'date-fns';
import {
  HOURS,
  getShiftDurationMinutes,
  sortShiftsByStartTime,
  formatDateKey,
  canEditShift,
  getEditDisabledReason,
  SHIFT_STATUS,
} from './shift.utils';

const PIXELS_PER_HOUR = 60;

function getShiftBgColor(status) {
  if (status === SHIFT_STATUS.APPROVED) return '#22c55e';
  if (status === SHIFT_STATUS.CANCELLED) return '#ef4444';
  return '#3B82F6';
}

export function ShiftTimeline({ date, shifts, employeesMap, onEdit, onDelete, currentUser, isLoading }) {
  const dateKey = formatDateKey(date);
  const dayShifts = (shifts || []).filter((s) => s.date === dateKey);
  const sortedShifts = sortShiftsByStartTime(dayShifts);

  const getTopPosition = (startTime) => {
    const [h, m] = startTime.split(':').map(Number);
    return (h * 60 + m) * (PIXELS_PER_HOUR / 60);
  };

  const getHeight = (startTime, endTime) => {
    return getShiftDurationMinutes(startTime, endTime) * (PIXELS_PER_HOUR / 60);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Loading timeline...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-800">
          {format(typeof date === 'string' ? parseISO(date) : date, 'EEEE, d MMMM yyyy')}
        </h2>
      </div>
      <div className="relative">
        <div className="flex">
          <div className="w-16 flex-shrink-0 border-r border-slate-200">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-[60px] text-xs text-slate-500 pr-2 text-right"
                style={{ lineHeight: `${PIXELS_PER_HOUR}px` }}
              >
                {hour}
              </div>
            ))}
          </div>
          <div
            className="flex-1 relative min-h-[600px]"
            style={{ height: HOURS.length * PIXELS_PER_HOUR }}
          >
            {HOURS.slice(0, -1).map((_, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 border-t border-slate-100"
                style={{ top: (i + 1) * PIXELS_PER_HOUR }}
              />
            ))}
            {sortedShifts.map((shift) => {
              const editable = canEditShift(shift, currentUser);
              const disabledReason = getEditDisabledReason(shift, currentUser);
              return (
                <button
                  key={shift.id}
                  type="button"
                  onClick={() => editable && onEdit?.(shift)}
                  disabled={!editable}
                  title={!editable ? disabledReason : undefined}
                  className={`absolute left-2 right-2 rounded-lg px-3 py-2 text-left shadow-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    editable ? 'hover:shadow-md cursor-pointer' : 'cursor-not-allowed opacity-70'
                  }`}
                  style={{
                    top: getTopPosition(shift.startTime),
                    height: Math.max(getHeight(shift.startTime, shift.endTime), 40),
                    backgroundColor: getShiftBgColor(shift.status),
                    color: 'white',
                  }}
                >
                  <p className="font-medium truncate">{employeesMap?.[shift.employeeId] || shift.employeeId}</p>
                  <p className="text-xs opacity-80">
                    {shift.startTime} – {shift.endTime}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
