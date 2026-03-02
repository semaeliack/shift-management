import { useState, useMemo } from "react";
import {
  format,
  addDays,
  addMonths,
  addWeeks,
  startOfWeek,
  startOfMonth,
  parseISO,
} from "date-fns";
import { useShifts } from "./useShifts";
import { useEmployees } from "./useEmployees";
import { useCreateShift } from "./useCreateShift";
import { useUpdateShift } from "./useUpdateShift";
import { useDeleteShift } from "./useDeleteShift";
import { ShiftCard } from "./ShiftCard";
import { ShiftModal } from "./ShiftModal";
import { ShiftListTable } from "./ShiftListTable";
import { MonthCalendarGrid } from "./MonthCalendarGrid";
import { EmployeeFilterDropdown } from "./EmployeeFilterDropdown";
import { Button } from "../../components/ui/Button";
import { getCurrentUser } from "../../shared/currentUser";
import {
  getWeekDays,
  groupShiftsByDate,
  formatDateKey,
  canEditShift,
  filterShiftsByRole,
} from "./shift.utils";

const EMPLOYEE_FILTER_ALL = "__all__";

export function ShiftsPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [viewMode, setViewMode] = useState("week");
  const [employeeFilter, setEmployeeFilter] = useState(EMPLOYEE_FILTER_ALL);

  const currentUser = getCurrentUser();
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const monthStart = startOfMonth(selectedDate);

  const { data: shifts = [], isLoading, error } = useShifts();
  const { data: employees = [] } = useEmployees();
  const createMutation = useCreateShift();
  const updateMutation = useUpdateShift();
  const deleteMutation = useDeleteShift();

  const employeesMap = useMemo(
    () => Object.fromEntries((employees || []).map((e) => [e.id, e.name])),
    [employees],
  );

  const visibleShifts = useMemo(() => {
    const byRole = filterShiftsByRole(shifts, currentUser);
    if (employeeFilter === EMPLOYEE_FILTER_ALL) return byRole;
    return byRole.filter((s) => s.employeeId === employeeFilter);
  }, [shifts, currentUser, employeeFilter]);

  const shiftsByDate = useMemo(
    () => groupShiftsByDate(visibleShifts),
    [visibleShifts],
  );

  const weekDays = useMemo(
    () => getWeekDays(weekStart.toISOString()),
    [weekStart],
  );

  const [createContext, setCreateContext] = useState(null);
  const [employeeEditWarning, setEmployeeEditWarning] = useState(false);

  const handleCreate = (cellData) => {
    setEditingShift(null);
    setCreateContext(cellData || null);
    setModalOpen(true);
  };

  const handleShiftClick = (shift) => {
    if (currentUser?.role === "manager") {
      setEditingShift(shift);
      setCreateContext(null);
      setModalOpen(true);
    } else {
      setEmployeeEditWarning(true);
    }
  };

  const handleSubmit = (formData) => {
    if (editingShift) {
      updateMutation.mutate({ id: editingShift.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingShift(null);
    setCreateContext(null);
  };

  const handleApprove = (shift) => {
    updateMutation.mutate({ id: shift.id, data: { status: "approved" } });
  };

  const handleCancel = (shift) => {
    updateMutation.mutate({ id: shift.id, data: { status: "cancelled" } });
  };

  const navLabel =
    viewMode === "timeline"
      ? "All Shifts"
      : viewMode === "week"
        ? `${format(weekStart, "d MMM")} – ${format(addDays(weekStart, 6), "d MMM yyyy")}`
        : viewMode === "month"
          ? format(monthStart, "MMMM yyyy")
          : format(selectedDate, "d MMMM yyyy");

  const handlePrev = () => {
    if (viewMode === "week") setSelectedDate(addWeeks(weekStart, -1));
    else if (viewMode === "month") setSelectedDate(addMonths(monthStart, -1));
    else setSelectedDate(addDays(selectedDate, -1));
  };

  const handleNext = () => {
    if (viewMode === "week") setSelectedDate(addWeeks(weekStart, 1));
    else if (viewMode === "month") setSelectedDate(addMonths(monthStart, 1));
    else setSelectedDate(addDays(selectedDate, 1));
  };

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700">
        Failed to load shifts. Ensure json-server is running on port 3001.
      </div>
    );
  }

  const managerEmployees =
    currentUser?.role === "manager"
      ? employees.filter(
          (e) =>
            e.id === currentUser.id ||
            (currentUser.managedEmployeeIds || []).includes(e.id),
        )
      : [];

  const showEmployeeFilter =
    currentUser?.role === "manager" && managerEmployees.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            {viewMode !== "timeline" && (
              <Button onClick={handlePrev} variant="secondary" size="sm">
                ← Prev
              </Button>
            )}
            {viewMode === "timeline" ? (
              <span className="text-lg font-medium text-slate-800 min-w-[220px] text-center">
                {navLabel}
              </span>
            ) : (
              <label className="relative cursor-pointer block min-w-[220px]">
                <input
                  type="date"
                  value={format(selectedDate, "yyyy-MM-dd")}
                  onChange={(e) => setSelectedDate(parseISO(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  aria-label="Select date"
                />
                <span className="block text-lg font-medium text-slate-800 min-w-[220px] text-center px-2 py-1 rounded hover:bg-slate-100 pointer-events-none">
                  {navLabel}
                </span>
              </label>
            )}
            {viewMode !== "timeline" && (
              <Button onClick={handleNext} variant="secondary" size="sm">
                Next →
              </Button>
            )}
          </div>
          {showEmployeeFilter && (
            <EmployeeFilterDropdown
              employees={managerEmployees}
              value={employeeFilter}
              onChange={setEmployeeFilter}
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`px-4 py-2 text-sm font-medium ${
                viewMode === "week"
                  ? "bg-primary-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`px-4 py-2 text-sm font-medium ${
                viewMode === "month"
                  ? "bg-primary-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`px-4 py-2 text-sm font-medium ${
                viewMode === "timeline"
                  ? "bg-primary-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              List
            </button>
          </div>
          <Button onClick={() => handleCreate()}>+ New Shift</Button>
        </div>
      </div>

      {viewMode === "week" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200">
            {weekDays.map((day) => (
              <div
                key={day.toISOString()}
                className="p-3 text-center text-sm font-medium text-slate-600 bg-slate-50 border-r last:border-r-0 border-slate-200"
              >
                {format(day, "EEE")}
                <div className="text-lg text-slate-800 mt-1">
                  {format(day, "d")}
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 min-h-[400px]">
            {weekDays.map((day) => {
              const dateKey = formatDateKey(day);
              const dayShifts = shiftsByDate[dateKey] || [];
              return (
                <div
                  key={dateKey}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    handleCreate({
                      date: dateKey,
                      startTime: "09:00",
                      endTime: "17:00",
                    })
                  }
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    handleCreate({
                      date: dateKey,
                      startTime: "09:00",
                      endTime: "17:00",
                    })
                  }
                  className="p-2 border-r last:border-r-0 border-b border-slate-200 min-h-[200px] hover:bg-slate-50/50 cursor-pointer"
                >
                  {dayShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className="mb-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ShiftCard
                        shift={shift}
                        employeeName={employeesMap[shift.employeeId]}
                        onClick={handleShiftClick}
                        canEdit={canEditShift(shift, currentUser)}
                        isManager={currentUser?.role === "manager"}
                        onApprove={handleApprove}
                        onCancel={handleCancel}
                      />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          {isLoading && (
            <div className="p-8 text-center text-slate-500">
              Loading shifts...
            </div>
          )}
        </div>
      )}

      {viewMode === "month" && (
        <MonthCalendarGrid
          monthStart={monthStart}
          shifts={visibleShifts}
          employeesMap={employeesMap}
          onEdit={handleShiftClick}
          onEmptyCellClick={(dateKey) =>
            handleCreate({
              date: dateKey,
              startTime: "09:00",
              endTime: "17:00",
            })
          }
          onApprove={handleApprove}
          onCancel={handleCancel}
          currentUser={currentUser}
        />
      )}

      {viewMode === "timeline" && (
        <ShiftListTable
          shifts={visibleShifts}
          employeesMap={employeesMap}
          onEdit={handleShiftClick}
          onApprove={handleApprove}
          onCancel={handleCancel}
          currentUser={currentUser}
          canEditShift={canEditShift}
        />
      )}

      <ShiftModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingShift(null);
        }}
        shift={editingShift}
        createContext={createContext}
        existingShifts={shifts}
        employees={
          currentUser?.role === "employee"
            ? employees.filter((e) => e.id === currentUser.id)
            : employees.filter(
                (e) =>
                  e.id === currentUser.id ||
                  (currentUser.managedEmployeeIds || []).includes(e.id),
              )
        }
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        currentUser={currentUser}
      />

      {employeeEditWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setEmployeeEditWarning(false)}
            aria-hidden
          />
          <div className="relative bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6">
            <p className="text-slate-800">
              Only managers can edit shifts. Please contact your manager.
            </p>
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setEmployeeEditWarning(false)}>OK</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
