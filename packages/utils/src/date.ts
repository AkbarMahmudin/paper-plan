import {
  addDays,
  addMonths,
  addYears,
  compareAsc,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  differenceInCalendarYears,
  format,
  parseISO,
} from 'date-fns';
import { id } from 'date-fns/locale';

export type DateOnly = `${number}-${number}-${number}`;
export type DateOnlyInterval = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface DateOnlyPeriod {
  startDate: string;
  endDate: string;
  /** Zero-based interval number from the starting date. */
  index: number;
}

/** Compare calendar dates in YYYY-MM-DD format. */
export const compareDateOnly = (left: string, right: string): number =>
  compareAsc(parseISO(left), parseISO(right));

/** Add calendar days to a YYYY-MM-DD date using date-fns calendar arithmetic. */
export const addDateOnlyDays = (dateOnly: string, days: number): string => {
  return format(addDays(parseISO(dateOnly), days), 'yyyy-MM-dd');
};

/** Add whole calendar months or years, clamping to the last day of shorter months. */
export const addDateOnlyInterval = (
  dateOnly: string,
  amount: number,
  interval: 'monthly' | 'yearly',
): string => {
  const date = parseISO(dateOnly);
  const result = interval === 'monthly' ? addMonths(date, amount) : addYears(date, amount);
  return format(result, 'yyyy-MM-dd');
};

/**
 * Find the recurring date period containing targetDate, anchored at startDate.
 * Returns null when targetDate is before the recurrence starts.
 */
export const getDateOnlyPeriod = (
  startDate: string,
  targetDate: string,
  interval: DateOnlyInterval,
): DateOnlyPeriod | null => {
  if (compareDateOnly(targetDate, startDate) < 0) return null;
  const target = parseISO(targetDate);
  const start = parseISO(startDate);
  let index: number;
  let periodStart: string;
  let periodEnd: string;

  switch (interval) {
    case 'daily':
      index = differenceInCalendarDays(target, start);
      periodStart = targetDate;
      periodEnd = targetDate;
      break;
    case 'weekly':
      index = Math.floor(differenceInCalendarDays(target, start) / 7);
      periodStart = addDateOnlyDays(startDate, index * 7);
      periodEnd = addDateOnlyDays(periodStart, 6);
      break;
    case 'monthly': {
      index = differenceInCalendarMonths(target, start);
      periodStart = addDateOnlyInterval(startDate, index, 'monthly');
      if (compareDateOnly(periodStart, targetDate) > 0) index -= 1;
      periodStart = addDateOnlyInterval(startDate, index, 'monthly');
      periodEnd = addDateOnlyDays(addDateOnlyInterval(startDate, index + 1, 'monthly'), -1);
      break;
    }
    case 'yearly': {
      index = differenceInCalendarYears(target, start);
      periodStart = addDateOnlyInterval(startDate, index, 'yearly');
      if (compareDateOnly(periodStart, targetDate) > 0) index -= 1;
      periodStart = addDateOnlyInterval(startDate, index, 'yearly');
      periodEnd = addDateOnlyDays(addDateOnlyInterval(startDate, index + 1, 'yearly'), -1);
      break;
    }
  }

  return { startDate: periodStart, endDate: periodEnd, index };
};

/** Format a date using the Indonesian locale. The pattern follows date-fns tokens. */
export const formatDate = (date: Date, pattern = 'dd MMM yyyy') =>
  format(date, pattern, { locale: id });

/** Format a date and time, for example: 12 Nov 2026, 14:30. */
export const formatDateTime = (date: Date, pattern = 'dd MMM yyyy, HH:mm') =>
  format(date, pattern, { locale: id });

/** Format a date with its weekday and full month, for example: Kamis, 12 November 2026. */
export const formatLongDate = (date: Date, pattern = 'EEEE, dd MMMM yyyy') =>
  format(date, pattern, { locale: id });

/** Format only the time using a 24-hour clock. */
export const formatTime = (date: Date, pattern = 'HH:mm') => format(date, pattern, { locale: id });

/** Format a full Indonesian date and time using date-fns tokens. */
export const formatFullDateTime = (date: Date, pattern = 'EEEE, dd MMMM yyyy, HH:mm') =>
  format(date, pattern, { locale: id });
