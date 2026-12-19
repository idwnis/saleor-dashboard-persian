import { formatMoney, formatMoneyAmount, formatMoneyRange } from "./index";
import {
  formatTomanToParts,
  getCurrencyLabel,
  getPriceInputCurrencyLabel,
  isTomanDisplay,
} from "./toman";

describe("isTomanDisplay", () => {
  it.each(["fa", "FA", "fa-IR", "FA_IR"])("is true for IRR in %s", locale => {
    // Arrange / Act / Assert
    expect(isTomanDisplay("IRR", locale)).toBe(true);
    expect(isTomanDisplay("irr", locale)).toBe(true);
  });

  it.each([
    ["IRR", "en"],
    ["IRR", "ar"],
    ["IRR", "fr"],
    ["USD", "fa"],
    ["EUR", "fa"],
    [undefined, "fa"],
  ])("is false for %s in %s", (currency, locale) => {
    // Arrange / Act / Assert
    expect(isTomanDisplay(currency, locale)).toBe(false);
  });
});

describe("toman display of IRR in Persian", () => {
  it("formats an amount in toman with Persian digits and separators", () => {
    // Arrange
    const money = { amount: 1234560, currency: "IRR" };

    // Act
    const amount = formatMoneyAmount(money, "fa");
    const full = formatMoney(money, "fa");

    // Assert
    expect(amount).toBe("۱۲۳٬۴۵۶");
    expect(full).toBe("۱۲۳٬۴۵۶ تومان");
  });

  it("keeps a last rial digit as one toman decimal instead of hiding it", () => {
    // Arrange / Act
    const amount = formatMoneyAmount({ amount: 12345, currency: "IRR" }, "fa");

    // Assert
    expect(amount).toBe("۱٬۲۳۴٫۵");
  });

  it("formats zero and negative amounts", () => {
    // Arrange / Act / Assert
    expect(formatMoney({ amount: 0, currency: "IRR" }, "fa")).toBe("۰ تومان");
    expect(formatMoneyAmount({ amount: -500000, currency: "IRR" }, "fa")).toContain("۵۰٬۰۰۰");
    expect(formatMoneyAmount({ amount: -500000, currency: "IRR" }, "fa")).toMatch(/[-−]/);
  });

  it("formats a range in toman", () => {
    // Arrange / Act
    const range = formatMoneyRange(
      { amount: 100000, currency: "IRR" },
      { amount: 250000, currency: "IRR" },
      "fa",
    );

    // Assert
    expect(range).toContain("۱۰٬۰۰۰");
    expect(range).toContain("۲۵٬۰۰۰");
    expect(range.endsWith(" تومان")).toBe(true);
  });

  it("returns parts with a currency part for the datagrid", () => {
    // Arrange / Act
    const parts = formatTomanToParts(1234560);

    // Assert
    expect(parts.map(part => part.value).join("")).toBe("۱۲۳٬۴۵۶ تومان");
    expect(parts.at(-1)).toEqual({ type: "currency", value: "تومان" });
  });

  it("returns range parts for the datagrid", () => {
    // Arrange / Act
    const parts = formatTomanToParts([100000, 250000]);
    const text = parts.map(part => part.value).join("");

    // Assert
    expect(text).toContain("۱۰٬۰۰۰");
    expect(text).toContain("۲۵٬۰۰۰");
    expect(parts.at(-1)).toEqual({ type: "currency", value: "تومان" });
  });

  it("labels amounts as toman and price inputs as rial", () => {
    // Arrange / Act / Assert
    expect(getCurrencyLabel("IRR", "fa")).toBe("تومان");
    expect(getPriceInputCurrencyLabel("IRR", "fa")).toBe("ریال");
  });
});

describe("other currencies and languages stay as before", () => {
  it("keeps IRR in English in rial with the Intl format", () => {
    // Arrange
    const money = { amount: 1234560, currency: "IRR" };

    // Act / Assert
    expect(formatMoneyAmount(money, "en")).toBe("1,234,560");
    expect(formatMoney(money, "en")).toBe(
      new Intl.NumberFormat("en", { style: "currency", currency: "IRR" }).format(1234560),
    );
    expect(getCurrencyLabel("IRR", "en")).toBe("IRR");
    expect(getPriceInputCurrencyLabel("IRR", "en")).toBe("IRR");
  });

  it("keeps USD in Persian unchanged", () => {
    // Arrange
    const money = { amount: 12.5, currency: "USD" };

    // Act / Assert
    expect(formatMoneyAmount(money, "fa")).toBe(
      (12.5).toLocaleString("fa", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    );
    expect(formatMoney(money, "fa")).toBe(
      new Intl.NumberFormat("fa", { style: "currency", currency: "USD" }).format(12.5),
    );
    expect(getCurrencyLabel("USD", "fa")).toBe("USD");
  });

  it("keeps a USD range in English unchanged", () => {
    // Arrange / Act
    const range = formatMoneyRange(
      { amount: 10, currency: "USD" },
      { amount: 20, currency: "USD" },
      "en",
    );

    // Assert
    expect(range).toBe("$10.00 – $20.00");
  });
});
