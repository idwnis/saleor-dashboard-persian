import vazirmatnUrl from "vazirmatn/fonts/webfonts/Vazirmatn[wght].woff2?url";

// Persian/Arabic letters, Persian digits, joiners and presentation forms.
const persianUnicodeRange =
  "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200F, U+FB50-FDFF, U+FE70-FEFF";

// Every family the dashboard draws text with, including the data grid's canvas.
const latinFamilies = ["Inter", "Inter var", "Geist", "Geist var"];

/**
 * Vazirmatn (open source) for Persian text. Registered under the dashboard's own font names but
 * only for Persian characters, so Persian letters use Vazirmatn while Latin text keeps Inter or
 * Geist. Browsers download the font only once Persian text appears on the page.
 */
export const registerPersianFont = (): void => {
  if (
    typeof document === "undefined" ||
    !("fonts" in document) ||
    typeof FontFace === "undefined"
  ) {
    return;
  }

  // `add` comes from Set, which the project's DOM typings (no "dom.iterable") leave out.
  const fonts = document.fonts as FontFaceSet & { add: (font: FontFace) => unknown };

  for (const family of latinFamilies) {
    fonts.add(
      new FontFace(family, `url("${vazirmatnUrl}") format("woff2")`, {
        weight: "100 900",
        unicodeRange: persianUnicodeRange,
        display: "swap",
      }),
    );
  }
};
