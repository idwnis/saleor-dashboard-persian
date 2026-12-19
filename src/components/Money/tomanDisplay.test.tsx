import {
  getMoneyCellParts,
  joinNumberParts,
} from "@dashboard/components/Datagrid/customCells/Money/MoneyCell";
import { Locale, RawLocaleProvider } from "@dashboard/components/Locale/Locale";
import { PriceFieldV2 } from "@dashboard/components/PriceFieldV2/PriceFieldV2";
import { type OrderLinesUpdateFragment } from "@dashboard/graphql";
import { OrderValue } from "@dashboard/orders/components/OrderSummary/OrderValue";
import { ThemeWrapper } from "@test/themeWrapper";
import { render, screen } from "@testing-library/react";
import { type ReactNode } from "react";
import { IntlProvider } from "react-intl";
import { MemoryRouter } from "react-router-dom";

import Money from "./Money";

const renderIn = (locale: Locale, ui: ReactNode) =>
  render(
    <MemoryRouter>
      <IntlProvider defaultLocale={Locale.EN} locale={locale}>
        <RawLocaleProvider value={{ locale, setLocale: () => undefined }}>
          <ThemeWrapper>{ui}</ThemeWrapper>
        </RawLocaleProvider>
      </IntlProvider>
    </MemoryRouter>,
  );

const irr = (amount: number) => ({ __typename: "Money" as const, amount, currency: "IRR" });

const orderValueProps: {
  orderSubtotal: OrderLinesUpdateFragment["subtotal"];
  shippingMethodName: string;
  shippingPrice: OrderLinesUpdateFragment["shippingPrice"];
  orderTotal: OrderLinesUpdateFragment["total"];
  discounts: OrderLinesUpdateFragment["discounts"];
  isShippingRequired: boolean;
  shippingMethods: OrderLinesUpdateFragment["shippingMethods"];
  shippingMethod: OrderLinesUpdateFragment["shippingMethod"];
  lineDiscountsSummary: [];
  giftCardsAmount: null;
  usedGiftCards: null;
  displayGrossPrices: boolean;
  undiscountedSubtotal: number;
  voucherId: null;
} = {
  orderSubtotal: { __typename: "TaxedMoney", gross: irr(12000000), net: irr(12000000) },
  shippingMethodName: "پست",
  shippingPrice: { __typename: "TaxedMoney", gross: irr(500000) },
  orderTotal: {
    __typename: "TaxedMoney",
    gross: irr(12500000),
    net: irr(12500000),
    tax: irr(0),
  },
  discounts: [],
  isShippingRequired: true,
  shippingMethods: [],
  shippingMethod: null,
  lineDiscountsSummary: [],
  giftCardsAmount: null,
  usedGiftCards: null,
  displayGrossPrices: true,
  undiscountedSubtotal: 12000000,
  voucherId: null,
};

describe("Money component", () => {
  it("shows IRR in Persian as toman, the word after the number", () => {
    // Arrange / Act
    renderIn(Locale.FA, <Money money={{ amount: 1234560, currency: "IRR" }} />);

    // Assert
    expect(screen.getByTestId("money-value")).toHaveTextContent("۱۲۳٬۴۵۶تومان");
  });

  it("keeps IRR in English in rial with the code", () => {
    // Arrange / Act
    renderIn(Locale.EN, <Money money={{ amount: 1234560, currency: "IRR" }} />);

    // Assert
    expect(screen.getByTestId("money-value")).toHaveTextContent("IRR1,234,560");
  });

  it("keeps USD in Persian with its code", () => {
    // Arrange / Act
    renderIn(Locale.FA, <Money money={{ amount: 12.5, currency: "USD" }} />);

    // Assert
    expect(screen.getByTestId("money-value")).toHaveTextContent("USD");
    expect(screen.queryByText("تومان")).not.toBeInTheDocument();
  });
});

describe("order summary", () => {
  it("shows subtotal, shipping and total of an IRR order in toman in Persian", () => {
    // Arrange / Act
    renderIn(Locale.FA, <OrderValue {...orderValueProps} />);

    // Assert
    const amounts = screen.getAllByTestId("amount").map(element => element.textContent);

    expect(amounts).toContain("۱٬۲۰۰٬۰۰۰");
    expect(amounts).toContain("۵۰٬۰۰۰");
    expect(screen.getByTestId("order-total")).toHaveTextContent("۱٬۲۵۰٬۰۰۰");
    expect(screen.getByText("تومان")).toBeInTheDocument();
  });

  it("shows the same order in English in rial", () => {
    // Arrange / Act
    renderIn(Locale.EN, <OrderValue {...orderValueProps} />);

    // Assert (react-intl is mocked in unit tests: formatNumber returns the number as is)
    const amounts = screen.getAllByTestId("amount").map(element => element.textContent);

    expect(amounts).toContain("12000000");
    expect(amounts).toContain("500000");
    expect(screen.queryByText("تومان")).not.toBeInTheDocument();
  });
});

describe("datagrid money cell", () => {
  it("draws an IRR price in Persian in toman", () => {
    // Arrange / Act
    const parts = getMoneyCellParts({
      currency: "IRR",
      value: 2500000,
      displayValue: 2500000,
      isRange: false,
      locale: Locale.FA,
    });

    // Assert
    expect(parts?.format.map(part => part.value).join("")).toBe("۲۵۰٬۰۰۰ تومان");
  });

  it("draws an IRR price in English with the IRR code", () => {
    // Arrange / Act
    const parts = getMoneyCellParts({
      currency: "IRR",
      value: 2500000,
      displayValue: 2500000,
      isRange: false,
      locale: Locale.EN,
    });

    // Assert
    expect(parts?.format.find(part => part.type === "currency")?.value).toBe("IRR");
    expect(parts?.format.map(part => part.value).join("")).toContain("2,500,000");
  });
});

describe("datagrid money cell drawing", () => {
  it("draws a number as one text, so the mirrored right-to-left grid cannot reorder its pieces", () => {
    // Arrange
    const parts = getMoneyCellParts({
      currency: "IRR",
      value: 8500000,
      displayValue: 8500000,
      isRange: false,
      locale: Locale.FA,
    });

    // Act
    const joined = joinNumberParts(parts?.format ?? []);

    // Assert
    expect(joined).toEqual([
      { type: "integer", value: "۸۵۰٬۰۰۰ " },
      { type: "currency", value: "تومان" },
    ]);
  });

  it("keeps the currency code as its own part in English", () => {
    // Arrange
    const parts = getMoneyCellParts({
      currency: "USD",
      value: 1234.5,
      displayValue: 1234.5,
      isRange: false,
      locale: Locale.EN,
    });

    // Act
    const joined = joinNumberParts(parts?.format ?? []);

    // Assert
    expect(joined.map(part => part.value).join("")).toBe(
      parts?.format.map(part => part.value).join(""),
    );
    expect(joined.filter(part => part.type === "currency")).toEqual([
      { type: "currency", value: "USD" },
    ]);
  });
});

describe("price input", () => {
  it("labels an IRR price input in Persian as rial, since staff type the stored rial value", () => {
    // Arrange / Act
    renderIn(Locale.FA, <PriceFieldV2 currencySymbol="IRR" value="2500000" onChange={jest.fn()} />);

    // Assert
    expect(screen.getByText("ریال")).toBeInTheDocument();
    expect(screen.getByTestId("price-field-v2")).toHaveValue("2500000");
  });

  it("keeps the IRR code on the input in English", () => {
    // Arrange / Act
    renderIn(Locale.EN, <PriceFieldV2 currencySymbol="IRR" value="2500000" onChange={jest.fn()} />);

    // Assert
    expect(screen.getByText("IRR")).toBeInTheDocument();
  });
});
