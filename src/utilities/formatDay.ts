import dayjs from "dayjs";

/** "25 December 2027", or null when the value is not a date. */
export const formatDay = (date: string | null | undefined): string | null => {
  const day = dayjs(date);
  return date && day.isValid() ? day.format("D MMMM YYYY") : null;
};
