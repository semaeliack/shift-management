import {
  formatShiftTime,
  SHIFT_STATUS,
  getShiftStatusBgColor,
} from "./shift.utils";

const CARD_COLOR_DEFAULT = "#3B82F6";
const CARD_COLOR_APPROVED = "#22c55e";
const CARD_COLOR_CANCELLED = "#ef4444";
const CARD_COLOR_DRAFT = "#94a3b8";

function getCardColor(status) {
  if (status === SHIFT_STATUS.APPROVED) return CARD_COLOR_APPROVED;
  if (status === SHIFT_STATUS.CANCELLED) return CARD_COLOR_CANCELLED;
  if (status === SHIFT_STATUS.DRAFT) return CARD_COLOR_DRAFT;
  return CARD_COLOR_DEFAULT;
}

export function ShiftCard({
  shift,
  employeeName,
  onClick,
  canEdit = true,
  isManager,
  onApprove,
  onCancel,
}) {
  const disabled = !canEdit;
  const statusBg = getShiftStatusBgColor(shift?.status);
  const barColor = getCardColor(shift?.status);
  const handleClick = (e) => {
    e.stopPropagation();
    onClick?.(shift);
  };
  const isDraft = shift?.status === SHIFT_STATUS.DRAFT;
  const showApproveCancel = isManager && isDraft && onApprove && onCancel;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        className={`w-full text-left p-2 rounded border transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 relative overflow-hidden ${
          statusBg || "border-slate-200"
        } ${
          disabled
            ? "cursor-pointer opacity-90 hover:border-slate-300"
            : "hover:border-slate-300 hover:shadow-sm"
        }`}
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-l"
          style={{ backgroundColor: barColor }}
        />
        <div className="pl-2 relative">
          <p className="text-sm text-slate-800 truncate">
            {employeeName || shift.employeeId}
          </p>
          <p className="text-xs text-slate-500">
            {formatShiftTime(shift.startTime, shift.endTime)}
          </p>
        </div>
      </button>
      {showApproveCancel && (
        <div
          className="mt-1 flex flex-col gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onApprove(shift)}
            className="w-full px-2 py-1 text-xs font-medium bg-green-600 text-white rounded hover:bg-green-700"
          >
            Approve
          </button>

          <button
            type="button"
            onClick={() => onCancel(shift)}
            className="w-full px-2 py-1 text-xs font-medium bg-red-600 text-white rounded hover:bg-red-700"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
