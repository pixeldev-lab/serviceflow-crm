import dayjs from 'dayjs';

const SHORT_DATE = 'MMM D';

/** "Nov 17 – Nov 24", "From Nov 17", "Until Nov 24". */
export const formatDateRange = (dateFrom?: string, dateTo?: string): string | null => {
  if (dateFrom && dateTo) {
    return dateFrom === dateTo
      ? dayjs(dateFrom).format(SHORT_DATE)
      : `${dayjs(dateFrom).format(SHORT_DATE)} – ${dayjs(dateTo).format(SHORT_DATE)}`;
  }

  if (dateFrom) {
    return `From ${dayjs(dateFrom).format(SHORT_DATE)}`;
  }

  return dateTo ? `Until ${dayjs(dateTo).format(SHORT_DATE)}` : null;
};
