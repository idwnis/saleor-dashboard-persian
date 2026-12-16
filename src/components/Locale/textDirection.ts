const rtlLanguages = new Set(["ar", "fa", "he", "ps", "ur", "yi", "ckb", "dv"]);

type TextDirection = "ltr" | "rtl";

/** "fa", "fa-IR" and "FA_IR" are right-to-left; every language the dashboard ships besides
 * Arabic and Persian is left-to-right. */
export const getTextDirection = (locale: string): TextDirection => {
  const base = locale.trim().toLowerCase().split(/[-_]/)[0] ?? "";

  return rtlLanguages.has(base) ? "rtl" : "ltr";
};

/** Whether the page is laid out right-to-left now. For code that works with pointer positions. */
export const isPageRtl = (): boolean => document.documentElement.dir === "rtl";
