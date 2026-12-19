/**
 * Iranian shops keep prices in rial (IRR), the official currency, but people
 * read and talk in toman: 1 toman = 10 rial. In the Persian dashboard an IRR
 * amount is shown as toman (amount ÷ 10), with Persian digits, thousands
 * separators and the word «تومان». Only what is shown changes: stored amounts,
 * API values and price inputs stay in rial.
 *
 * Every other currency, and IRR in any other language, is left untouched.
 */

export const TOMAN_LABEL = "تومان";

/** Label next to IRR price inputs in Persian, so staff know they type rial. */
const RIAL_LABEL = "ریال";

const RIAL_PER_TOMAN = 10;

/** "fa", "fa-IR", "FA_IR" … */
const isPersianLocale = (locale: string | undefined | null): boolean =>
  !!locale && /^fa(?:[-_]|$)/i.test(locale);

export const isTomanDisplay = (
  currency: string | undefined | null,
  locale: string | undefined | null,
): boolean => currency?.toUpperCase() === "IRR" && isPersianLocale(locale);

const rialToToman = (rial: number): number => rial / RIAL_PER_TOMAN;

/** Currency label to show next to an amount: «تومان» for IRR in Persian, else the code. */
export const getCurrencyLabel = (currency: string, locale: string): string =>
  isTomanDisplay(currency, locale) ? TOMAN_LABEL : currency;

/** Currency label next to a price input, where staff type the stored (rial) value. */
export const getPriceInputCurrencyLabel = (currency: string, locale: string): string =>
  isTomanDisplay(currency, locale) ? RIAL_LABEL : currency;

interface TomanFormatOptions {
  signDisplay?: Intl.NumberFormatOptions["signDisplay"];
}

// A rial amount that is not a multiple of 10 keeps its last digit as one toman decimal,
// so nothing is hidden by rounding.
const tomanNumberFormat = (options: TomanFormatOptions = {}) =>
  new Intl.NumberFormat("fa", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
    ...options,
  });

/** Number only, in toman: 1234560 → "۱۲۳٬۴۵۶". */
export const formatTomanAmount = (rial: number, options?: TomanFormatOptions): string =>
  tomanNumberFormat(options).format(rialToToman(rial));

/** Number and label, in toman: 1234560 → "۱۲۳٬۴۵۶ تومان". */
export const formatToman = (rial: number, options?: TomanFormatOptions): string =>
  `${formatTomanAmount(rial, options)} ${TOMAN_LABEL}`;

/** 100000, 250000 → "۱۰٬۰۰۰–۲۵٬۰۰۰ تومان". */
export const formatTomanRange = (rialFrom: number, rialTo: number): string =>
  `${tomanNumberFormat().formatRange(rialToToman(rialFrom), rialToToman(rialTo))} ${TOMAN_LABEL}`;

/**
 * Parts in the shape of `Intl.NumberFormat#formatToParts` with a "currency" part,
 * for callers that draw each part themselves (the datagrid money cell).
 */
export const formatTomanToParts = (rial: number | [number, number]): Intl.NumberFormatPart[] => {
  const format = tomanNumberFormat();
  const numberParts: Intl.NumberFormatPart[] = Array.isArray(rial)
    ? (format.formatRangeToParts(
        rialToToman(rial[0]),
        rialToToman(rial[1]),
      ) as Intl.NumberFormatPart[])
    : format.formatToParts(rialToToman(rial));

  return [
    ...numberParts.map(({ type, value }) => ({ type, value })),
    { type: "literal", value: " " },
    { type: "currency", value: TOMAN_LABEL },
  ];
};
