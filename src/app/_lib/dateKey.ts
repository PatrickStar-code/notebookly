const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function dateToDateKeyUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseDateKeyToUtcDate(dateKey: string): Date {
  if (!isValidDateKey(dateKey)) {
    throw new Error("Data inválida.");
  }
  return new Date(`${dateKey}T00:00:00.000Z`);
}

export function getLocalTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(
    now.getDate()
  )}`;
}

/**
 * Permite até UTC+1 dia para não rejeitar fusos horários à frente de UTC
 * enquanto ainda bloqueia datas futuras no servidor.
 */
export function getMaxAllowedServerDateKey(): string {
  const now = new Date();
  const maxUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  );
  return dateToDateKeyUtc(maxUtc);
}

export function isFutureDateKey(dateKey: string, todayKey: string): boolean {
  return dateKey > todayKey;
}

export function formatDateKeyPtBr(
  dateKey: string,
  options?: { includeWeekday?: boolean; short?: boolean }
): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split("-").map(Number);

  if (options?.short) {
    return `${pad2(d)}/${pad2(m)}`;
  }

  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: options?.includeWeekday ? "long" : undefined,
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(dt);

  return options?.includeWeekday
    ? formatted.charAt(0).toUpperCase() + formatted.slice(1)
    : formatted;
}

export function formatMonthYearPtBr(
  year: number,
  monthIndex0: number
): string {
  const dt = new Date(Date.UTC(year, monthIndex0, 15, 12, 0, 0));
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(dt);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export interface CalendarGridCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
}

export function buildMonthGrid(
  year: number,
  monthIndex0: number
): CalendarGridCell[] {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex0, 1));
  const startWeekday = firstOfMonth.getUTCDay(); // 0 = Domingo
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();

  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
  const cells: CalendarGridCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - startWeekday + 1;
    const cellDate = new Date(Date.UTC(year, monthIndex0, dayOffset));
    const dateKey = dateToDateKeyUtc(cellDate);
    cells.push({
      dateKey,
      day: cellDate.getUTCDate(),
      inCurrentMonth:
        cellDate.getUTCFullYear() === year &&
        cellDate.getUTCMonth() === monthIndex0,
    });
  }

  return cells;
}

export function parseYearMonthFromDateKey(dateKey: string): {
  year: number;
  monthIndex0: number;
} {
  const [y, m] = dateKey.split("-").map(Number);
  return { year: y, monthIndex0: m - 1 };
}

export function formatMonthKey(year: number, monthIndex0: number): string {
  return `${year}-${pad2(monthIndex0 + 1)}`;
}
