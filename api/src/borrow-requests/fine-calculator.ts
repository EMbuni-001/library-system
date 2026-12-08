const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Convert a Date to UTC midnight so overdue checks compare calendar days fairly
function toUtcDayMs(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/**
 * Calculates overdue library fines in Kenyan Shillings (KSh).
 * Returns 0 when returned on or before the due date.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 50,
): number {
  if (
    !(dueDate instanceof Date) ||
    !(returnDate instanceof Date) ||
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(returnDate.getTime()) ||
    ratePerDay <= 0
  ) {
    return 0;
  }

  const diffDays = Math.floor(
    (toUtcDayMs(returnDate) - toUtcDayMs(dueDate)) / MS_PER_DAY,
  );

  if (diffDays <= 0) {
    return 0;
  }

  return diffDays * ratePerDay;
}
