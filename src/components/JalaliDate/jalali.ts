/**
 * Jalali (Persian, شمسی) calendar helpers on top of Intl's `persian` calendar, the same source the
 * rest of the dashboard uses to show dates in Persian, so a picked date and a shown date always
 * agree. Dates are calendar days: conversions run in UTC and never pass through the browser's time
 * zone, so a day cannot shift.
 */

export interface JalaliDate {
  year: number;
  month: number;
  day: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const persianParts = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

const monthNames = new Intl.DateTimeFormat("fa-u-ca-persian", {
  timeZone: "UTC",
  month: "long",
});

const pad = (value: number, length: number): string => String(value).padStart(length, "0");

const fromUtc = (time: number): JalaliDate => {
  const parts = persianParts.formatToParts(new Date(time));
  const get = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find(part => part.type === type)?.value);

  return { year: get("year"), month: get("month"), day: get("day") };
};

const isoFromUtc = (time: number): string => new Date(time).toISOString().slice(0, 10);

const dayOfYear = ({ month, day }: JalaliDate): number =>
  month <= 6 ? (month - 1) * 31 + day : 186 + (month - 7) * 30 + day;

/** UTC midnight of a Jalali date, assuming the date exists. */
const toUtc = (date: JalaliDate): number | null => {
  // Farvardin 1 falls on 20 or 21 March of the year jy + 621: estimate, then correct.
  let time = Date.UTC(date.year + 621, 2, 20) + (dayOfYear(date) - 1) * DAY_MS;

  // The estimate is at most a day or two off; across the year end, step a day at a time.
  for (let attempt = 0; attempt < 5; attempt++) {
    const found = fromUtc(time);
    const diff =
      found.year === date.year
        ? dayOfYear(date) - dayOfYear(found)
        : Math.sign(date.year - found.year);

    if (diff === 0) {
      return time;
    }

    time += diff * DAY_MS;
  }

  return null;
};

export const jalaliMonthLength = (year: number, month: number): number => {
  if (month <= 6) {
    return 31;
  }

  if (month <= 11) {
    return 30;
  }

  const esfand29 = toUtc({ year, month: 12, day: 29 });

  if (esfand29 === null) {
    return 29;
  }

  return fromUtc(esfand29 + DAY_MS).month === 12 ? 30 : 29;
};

const isValidJalali = ({ year, month, day }: JalaliDate): boolean =>
  Number.isInteger(year) &&
  Number.isInteger(month) &&
  Number.isInteger(day) &&
  year >= 1 &&
  month >= 1 &&
  month <= 12 &&
  day >= 1 &&
  day <= jalaliMonthLength(year, month);

/** Reads the first ten characters as `YYYY-MM-DD`. */
export const gregorianToJalali = (iso: string): JalaliDate | null => {
  const match = ISO_DATE.exec(iso);

  if (!match) {
    return null;
  }

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const time = Date.UTC(year, month - 1, day);
  const check = new Date(time);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return fromUtc(time);
};

/** `YYYY-MM-DD`, or null when the Jalali date does not exist. */
export const jalaliToGregorian = (date: JalaliDate): string | null => {
  if (!isValidJalali(date)) {
    return null;
  }

  const time = toUtc(date);

  return time === null ? null : isoFromUtc(time);
};

const toLatinDigits = (text: string): string =>
  text.replace(/[۰-۹٠-٩]/g, digit => {
    const persian = PERSIAN_DIGITS.indexOf(digit);

    return String(persian >= 0 ? persian : ARABIC_DIGITS.indexOf(digit));
  });

export const toPersianDigits = (text: string): string =>
  text.replace(/[0-9]/g, digit => PERSIAN_DIGITS[Number(digit)]);

/** Year, month and day with Persian, Arabic-Indic or Latin digits and `/`, `-`, `.` or spaces. */
export const parseJalaliText = (text: string): JalaliDate | null => {
  const match = /^(\d{4})[/\-.\s]+(\d{1,2})[/\-.\s]+(\d{1,2})$/.exec(toLatinDigits(text).trim());

  if (!match) {
    return null;
  }

  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };

  return isValidJalali(date) ? date : null;
};

export const formatJalaliText = ({ year, month, day }: JalaliDate): string =>
  toPersianDigits(`${pad(year, 4)}/${pad(month, 2)}/${pad(day, 2)}`);

/** For example «۲۶ آذر ۱۴۰۵». */
export const formatJalaliLong = ({ year, month, day }: JalaliDate): string =>
  toPersianDigits(`${day} ${jalaliMonthName(month)} ${year}`);

export const jalaliMonthName = (month: number): string => {
  // The 10th of each month of 1405, a year whose months are all known.
  const time = toUtc({ year: 1405, month, day: 10 });

  return time === null ? "" : monthNames.format(new Date(time));
};

/** Saturday 0 … Friday 6. */
export const jalaliWeekdayIndex = (date: JalaliDate): number => {
  const time = toUtc(date) ?? 0;

  // getUTCDay: Sunday 0 … Saturday 6.
  return (new Date(time).getUTCDay() + 1) % 7;
};

export const addJalaliDays = (date: JalaliDate, days: number): JalaliDate => {
  const time = toUtc(date);

  return time === null ? date : fromUtc(time + days * DAY_MS);
};

export const addJalaliMonths = (date: JalaliDate, months: number): JalaliDate => {
  const index = date.year * 12 + (date.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;

  return { year, month, day: Math.min(date.day, jalaliMonthLength(year, month)) };
};

export const compareJalali = (a: JalaliDate, b: JalaliDate): number =>
  a.year - b.year || a.month - b.month || a.day - b.day;

/** Today's calendar day where the browser is, as native date inputs use. */
export const todayJalali = (now: Date = new Date()): JalaliDate =>
  fromUtc(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
