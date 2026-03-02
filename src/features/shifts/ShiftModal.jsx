import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { validateShiftDuration, isShiftOverlapping, SHIFT_STATUS } from './shift.utils';

const initialForm = {
  employeeId: '',
  startTime: '09:00',
  endTime: '17:00',
  date: '',
  status: SHIFT_STATUS.DRAFT,
};

export function ShiftModal({
  isOpen,
  onClose,
  shift,
  createContext,
  existingShifts = [],
  employees = [],
  onSubmit,
  isLoading,
  currentUser,
}) {
  const [form, setForm] = useState(initialForm);
  const [validationError, setValidationError] = useState(null);
  const isManager = currentUser?.role === 'manager';

  useEffect(() => {
    setValidationError(null);
    if (shift) {
      setForm({
        employeeId: shift.employeeId || '',
        startTime: shift.startTime || '09:00',
        endTime: shift.endTime || '17:00',
        date: shift.date || '',
        status: shift.status === SHIFT_STATUS.CANCELLED
          ? SHIFT_STATUS.CANCELLED
          : shift.status === SHIFT_STATUS.DRAFT
            ? SHIFT_STATUS.DRAFT
            : SHIFT_STATUS.APPROVED,
      });
    } else {
      const defaultEmployeeId =
        currentUser?.role === 'employee' && employees?.length === 1
          ? employees[0].id
          : '';
      const fromCell = createContext?.date;
      setForm({
        ...initialForm,
        date: fromCell || new Date().toISOString().slice(0, 10),
        startTime: createContext?.startTime || '09:00',
        endTime: createContext?.endTime || '17:00',
        employeeId: defaultEmployeeId,
      });
    }
  }, [shift, createContext, isOpen, currentUser?.role, employees]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError(null);
    const payload = {
      ...form,
      status: shift ? (form.status || shift.status) : SHIFT_STATUS.DRAFT,
    };

    const durationResult = validateShiftDuration(payload);
    if (!durationResult.valid) {
      setValidationError(durationResult.error);
      return;
    }

    const overlaps = isShiftOverlapping(existingShifts, payload, shift?.id);
    if (overlaps) {
      setValidationError('This shift overlaps with another shift for the same employee.');
      return;
    }

    onSubmit(payload);
    onClose();
    setForm(initialForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={shift ? 'Edit Shift' : 'Create Shift'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Employee
          </label>
          <select
            name="employeeId"
            value={form.employeeId}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">Select employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Start Time
            </label>
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              End Time
            </label>
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Date
          </label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        {isManager && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Shift Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value={SHIFT_STATUS.DRAFT}>Draft</option>
              <option value={SHIFT_STATUS.APPROVED}>Onaylı</option>
              <option value={SHIFT_STATUS.CANCELLED}>İptal</option>
            </select>
          </div>
        )}
        {validationError && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {validationError}
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : shift ? 'Update' : 'Create'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
