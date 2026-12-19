import { ThemeProvider } from "@saleor/macaw-ui-next";
import { PersianWrapper } from "@test/persianWrapper";
import { render, screen } from "@testing-library/react";

import { TimezoneProvider } from "../Timezone/Timezone";
import { DateTime } from "./DateTime";

const testDateTime = "2024-01-15T14:30:00Z";

describe("DateTime", () => {
  it("renders formatted datetime string in plain mode", () => {
    // Arrange & Act
    render(
      <ThemeProvider>
        <TimezoneProvider value="UTC">
          <DateTime date={testDateTime} plain />
        </TimezoneProvider>
      </ThemeProvider>,
    );

    // Assert
    expect(screen.getByText("Jan 15, 2024 2:30 PM")).toBeInTheDocument();
  });

  it("renders formatted datetime with timezone in plain mode", () => {
    // Arrange & Act
    render(
      <ThemeProvider>
        <TimezoneProvider value="America/New_York">
          <DateTime date={testDateTime} plain />
        </TimezoneProvider>
      </ThemeProvider>,
    );

    // Assert
    expect(screen.getByText("Jan 15, 2024 9:30 AM")).toBeInTheDocument();
  });

  it("renders relative time element in non-plain mode", () => {
    // Arrange & Act
    render(
      <ThemeProvider>
        <TimezoneProvider value="UTC">
          <DateTime date={testDateTime} />
        </TimezoneProvider>
      </ThemeProvider>,
    );

    // Assert
    const timeElement = screen.getByText(/ago|year|month|day|hour|minute|second/i);

    expect(timeElement).toBeInTheDocument();
  });
});

describe("DateTime in Persian", () => {
  const orderPlaced = "2026-12-16T21:37:05Z";

  it("shows the Jalali date and time, not Gregorian month names", () => {
    // Arrange & Act
    render(<DateTime date={orderPlaced} plain />, { wrapper: PersianWrapper });

    // Assert
    const expected = new Intl.DateTimeFormat("fa", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Tehran",
    }).format(new Date(orderPlaced));

    expect(expected).toContain("آذر ۱۴۰۵");
    expect(screen.getByText(expected)).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("دسامبر");
  });

  it("writes the relative time with Persian digits", () => {
    // Arrange & Act
    render(<DateTime date={orderPlaced} />, { wrapper: PersianWrapper });

    // Assert
    const relative = screen.getByText(/پیش|بعد/);

    expect(relative.textContent).not.toMatch(/[0-9]/);
  });

  it("shows the browser's wording instead of failing on a date it cannot read", () => {
    // Arrange & Act
    render(<DateTime date="not a date" plain />, { wrapper: PersianWrapper });

    // Assert
    expect(screen.getByText("Invalid date")).toBeInTheDocument();
  });
});
