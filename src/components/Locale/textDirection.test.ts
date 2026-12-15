import { getTextDirection } from "./textDirection";

describe("getTextDirection", () => {
  it.each(["fa", "FA", "fa-IR", "FA_IR", "ar", "he"])("returns rtl for %s", locale => {
    expect(getTextDirection(locale)).toBe("rtl");
  });

  it.each(["en", "EN", "de", "pt-BR", "zh-Hans", ""])("returns ltr for %s", locale => {
    expect(getTextDirection(locale)).toBe("ltr");
  });
});
