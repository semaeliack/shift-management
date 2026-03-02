import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addDays,
  addMonths,
  addWeeks,
  isSameDay,
  isWithinInterval,
  isSameMonth,
  parse,
  differenceInMinutes,
} from 'date-fns';

export const HOURS = Array.from({ length: 24 }, (_, i) =>
  i.toString().padStart(2, '0') + ':00'
);

export function formatShiftTime(startTime, endTime) {
  return `${startTime} - ${endTime}`;
}

export function getShiftDurationMinutes(startTime, endTime) {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  let endMinutes = endH * 60 + endM;
  const startMinutes = startH * 60 + startM;
  if (endMinutes < startMinutes) endMinutes += 24 * 60;
  return endMinutes - startMinutes;
}

export function getWeekDays(weekStart) {
  const start = startOfWeek(parseISO(weekStart), { weekStartsOn: 1 });
  const end = endOfWeek(parseISO(weekStart), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

/** Returns all days in month as a flat array, with padding to align week starts. */
export function getMonthDays(monthDate) {
  const date = typeof monthDate === 'string' ? parseISO(monthDate) : monthDate;
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  const firstWeekStart = startOfWeek(start, { weekStartsOn: 1 });
  const lastWeekEnd = endOfWeek(end, { weekStartsOn: 1 });
  return eachDayOfInterval({ start: firstWeekStart, end: lastWeekEnd });
}

export function groupShiftsByDate(shifts) {
  return shifts.reduce((acc, shift) => {
    const date = shift.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(shift);
    return acc;
  }, {});
}

export function sortShiftsByStartTime(shifts) {
  return [...shifts].sort((a, b) => {
    const [aH, aM] = a.startTime.split(':').map(Number);
    const [bH, bM] = b.startTime.split(':').map(Number);
    return aH * 60 + aM - (bH * 60 + bM);
  });
}

export function formatDateKey(date) {
  return format(typeof date === 'string' ? parseISO(date) : date, 'yyyy-MM-dd');
}

export function parseShiftDate(dateStr) {
  return parseISO(dateStr);
}

/**
 * Returns the employee identifier for overlap comparison.
 * Uses employeeId if present, falls back to employee for backward compatibility.
 */
/** Employee identifier for overlap/grouping. Uses employeeId (required in model). */
function getEmployeeKey(shift) {
  return shift.employeeId ?? shift.employee ?? '';
}

/**
 * Converts shift date + time to timestamps.
 * Normalizes night shifts: if endTime <= startTime, endTime is next day.
 */
function shiftToTimestamps(shift) {
  const baseDate = parseISO(shift.date);
  const [startH, startM] = shift.startTime.split(':').map(Number);
  const [endH, endM] = shift.endTime.split(':').map(Number);
  const startMs = baseDate.getTime() + (startH * 60 + startM) * 60 * 1000;
  let endMs = baseDate.getTime() + (endH * 60 + endM) * 60 * 1000;
  if (endMs <= startMs) {
    endMs += 24 * 60 * 60 * 1000;
  }
  return { startMs, endMs };
}

/**
 * Detects if newShift overlaps with any existing shift for the same employee.
 * Compares by employeeId (or employee as fallback). Excludes shift with excludeShiftId when editing.
 * Side-effect free.
 */
export function isShiftOverlapping(existingShifts, newShift, excludeShiftId = null) {
  const key = getEmployeeKey(newShift);
  if (!key) return false;
  const comparable = existingShifts.filter(
    (s) => getEmployeeKey(s) === key && s.id !== excludeShiftId
  );
  const { startMs: newStart, endMs: newEnd } = shiftToTimestamps(newShift);
  return comparable.some((s) => {
    const { startMs, endMs } = shiftToTimestamps(s);
    return newStart < endMs && newEnd > startMs;
  });
}

/**
 * Validates shift duration: min 1 hour, max 12 hours.
 * Returns { valid: boolean, error: string | null }.
 */
export function validateShiftDuration(shift) {
  const minutes = getShiftDurationMinutes(shift.startTime, shift.endTime);
  const hours = minutes / 60;
  if (hours < 1) {
    return { valid: false, error: 'Shift must be at least 1 hour long.' };
  }
  if (hours > 12) {
    return { valid: false, error: 'Shift cannot exceed 12 hours.' };
  }
  return { valid: true, error: null };
}

/**
 * Determines if currentUser can edit the shift.
 * Only managers can edit; employees cannot edit any shifts.
 */
export function canEditShift(shift, currentUser) {
  if (!currentUser?.role) return false;
  if (currentUser.role !== 'manager') return false;
  const visibleIds = [currentUser.id, ...(currentUser.managedEmployeeIds || [])];
  return visibleIds.includes(shift?.employeeId);
}

/** Returns reason why edit is disabled, or null if edit is allowed. */
export function getEditDisabledReason(shift, currentUser) {
  if (canEditShift(shift, currentUser)) return null;
  if (currentUser?.role === 'employee') {
    if (shift?.status === 'approved') return 'Approved shifts cannot be edited.';
    if (shift?.status === 'cancelled') return 'Cancelled shifts cannot be edited.';
    if (shift?.employeeId !== currentUser.id) return 'You can only edit your own shifts.';
  }
  return 'You do not have permission to edit this shift.';
}

/** Role-based visibility: employee sees only own shifts; manager sees own + managed employees' shifts. */
export function filterShiftsByRole(shifts, currentUser) {
  if (!currentUser) return [];
  if (currentUser.role === 'manager') {
    const visibleIds = [currentUser.id, ...(currentUser.managedEmployeeIds || [])];
    return shifts.filter((s) => visibleIds.includes(s.employeeId));
  }
  if (currentUser.role === 'employee') {
    return shifts.filter((s) => s.employeeId === currentUser.id);
  }
  return [];
}

/** Status display: Onaylı (approved) = green, İptal (cancelled) = red, draft = gray. */
export const SHIFT_STATUS = {
  DRAFT: 'draft',
  APPROVED: 'approved',
  CANCELLED: 'cancelled',
};

export function getShiftStatusBgColor(status) {
  if (status === SHIFT_STATUS.APPROVED) return 'bg-green-100 border-green-300';
  if (status === SHIFT_STATUS.CANCELLED) return 'bg-red-100 border-red-300';
  if (status === SHIFT_STATUS.DRAFT) return 'bg-slate-200 border-slate-400';
  return '';
}

export { format, parseISO, startOfWeek, startOfMonth, addDays, addMonths, addWeeks, isSameDay, isSameMonth, isWithinInterval };
