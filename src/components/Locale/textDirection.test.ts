import { getArrowKeyStep, getPageSide, getTextDirection } from "./textDirection";

describe("getTextDirection", () => {
  it.each(["fa", "FA", "fa-IR", "FA_IR", "ar", "he"])("returns rtl for %s", locale => {
    expect(getTextDirection(locale)).toBe("rtl");
  });

  it.each(["en", "EN", "de", "pt-BR", "zh-Hans", ""])("returns ltr for %s", locale => {
    expect(getTextDirection(locale)).toBe("ltr");
  });
});

describe("page direction helpers", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("dir");
  });

  it.each([
    { dir: "ltr", side: "right", expected: "right" },
    { dir: "rtl", side: "right", expected: "left" },
    { dir: "rtl", side: "left", expected: "right" },
  ] as const)("opens $side on the $expected in $dir", ({ dir, side, expected }) => {
    // Arrange
    document.documentElement.dir = dir;

    // Act & Assert
    expect(getPageSide(side)).toBe(expected);
  });

  it.each([
    { dir: "ltr", key: "ArrowRight", expected: 1 },
    { dir: "ltr", key: "ArrowLeft", expected: -1 },
    { dir: "rtl", key: "ArrowRight", expected: -1 },
    { dir: "rtl", key: "ArrowLeft", expected: 1 },
    { dir: "rtl", key: "ArrowDown", expected: 1 },
    { dir: "rtl", key: "ArrowUp", expected: -1 },
    { dir: "rtl", key: "Enter", expected: null },
  ])("moves $expected for $key in $dir", ({ dir, key, expected }) => {
    // Arrange
    document.documentElement.dir = dir;

    // Act & Assert
    expect(getArrowKeyStep(key)).toBe(expected);
  });
});
