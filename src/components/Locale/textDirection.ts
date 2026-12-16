const rtlLanguages = new Set(["ar", "fa", "he", "ps", "ur", "yi", "ckb", "dv"]);

export type TextDirection = "ltr" | "rtl";

/** "fa", "fa-IR" and "FA_IR" are right-to-left; every language the dashboard ships besides
 * Arabic and Persian is left-to-right. */
export const getTextDirection = (locale: string): TextDirection => {
  const base = locale.trim().toLowerCase().split(/[-_]/)[0] ?? "";

  return rtlLanguages.has(base) ? "rtl" : "ltr";
};

/** Whether the page is laid out right-to-left now. For code that works with pointer positions. */
export const isPageRtl = (): boolean => document.documentElement.dir === "rtl";

/** The side to open on, for popovers and tooltips that only know "left" and "right". */
export const getPageSide = (side: "left" | "right"): "left" | "right" => {
  if (!isPageRtl()) {
    return side;
  }

  return side === "left" ? "right" : "left";
};

/** How far an arrow key moves in a row of options: 1 is the next one, -1 the previous one. */
export const getArrowKeyStep = (key: string): 1 | -1 | null => {
  switch (key) {
    case "ArrowDown":
      return 1;
    case "ArrowUp":
      return -1;
    case "ArrowRight":
      return isPageRtl() ? -1 : 1;
    case "ArrowLeft":
      return isPageRtl() ? 1 : -1;
    default:
      return null;
  }
};
