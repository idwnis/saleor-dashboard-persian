import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { type JalaliDate } from "./jalali";
import { JalaliCalendar } from "./JalaliCalendar";

const today: JalaliDate = { year: 1405, month: 9, day: 26 };

const renderCalendar = (
  props: Partial<React.ComponentProps<typeof JalaliCalendar>> = {},
): {
  onSelect: jest.Mock;
  onClose: jest.Mock;
} => {
  const onSelect = jest.fn();
  const onClose = jest.fn();

  render(
    <JalaliCalendar value={null} today={today} onSelect={onSelect} onClose={onClose} {...props} />,
  );

  return { onSelect, onClose };
};

const day = (name: string): HTMLElement => screen.getByRole("button", { name });

describe("JalaliCalendar", () => {
  it("shows the month of the value", () => {
    // Arrange & Act
    renderCalendar({ value: { year: 1403, month: 12, day: 30 } });

    // Assert
    expect(screen.getByRole("heading")).toHaveTextContent("اسفند ۱۴۰۳");
  });

  it("shows today's month when there is no value", () => {
    // Arrange & Act
    renderCalendar();

    // Assert
    expect(screen.getByRole("heading")).toHaveTextContent("آذر ۱۴۰۵");
  });

  it("starts weeks on Saturday", () => {
    // Arrange & Act
    renderCalendar();

    // Assert
    const headers = screen.getAllByRole("columnheader").map(header => header.textContent);

    expect(headers).toEqual(["ش", "ی", "د", "س", "چ", "پ", "ج"]);

    const firstWeek = screen.getAllByRole("row")[1];
    const cells = within(firstWeek).getAllByRole("gridcell");

    // 1 Azar 1405 is a Sunday: second column.
    expect(cells[0]).toBeEmptyDOMElement();
    expect(within(cells[1]).getByRole("button")).toHaveAccessibleName("۱ آذر ۱۴۰۵");
  });

  it("marks the selected day and today for screen readers", () => {
    // Arrange & Act
    renderCalendar({ value: { year: 1405, month: 9, day: 20 } });

    // Assert
    expect(day("۲۰ آذر ۱۴۰۵").closest("[role=gridcell]")).toHaveAttribute("aria-selected", "true");
    expect(day("۲۶ آذر ۱۴۰۵")).toHaveAttribute("aria-current", "date");
    expect(day("۲۶ آذر ۱۴۰۵").closest("[role=gridcell]")).toHaveAttribute("aria-selected", "false");
  });

  it("goes from Esfand to Farvardin of the next year", async () => {
    // Arrange
    renderCalendar({ value: { year: 1403, month: 12, day: 30 } });

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));

    // Assert
    expect(screen.getByRole("heading")).toHaveTextContent("فروردین ۱۴۰۴");
  });

  it("goes back a month", async () => {
    // Arrange
    renderCalendar();

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));

    // Assert
    expect(screen.getByRole("heading")).toHaveTextContent("آبان ۱۴۰۵");
  });

  it("picks a year", async () => {
    // Arrange
    renderCalendar();

    // Act
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Year" }), "1400");

    // Assert
    expect(screen.getByRole("heading")).toHaveTextContent("آذر ۱۴۰۰");
  });

  it("focuses the selected day when it opens", () => {
    // Arrange & Act
    renderCalendar({ value: { year: 1405, month: 9, day: 20 } });

    // Assert
    expect(day("۲۰ آذر ۱۴۰۵")).toHaveFocus();
  });

  it("moves with the arrow keys the right-to-left way", async () => {
    // Arrange
    renderCalendar();

    // Act & Assert
    await userEvent.keyboard("{ArrowLeft}");
    expect(day("۲۷ آذر ۱۴۰۵")).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(day("۲۵ آذر ۱۴۰۵")).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    expect(day("۲ دی ۱۴۰۵")).toHaveFocus();
    expect(screen.getByRole("heading")).toHaveTextContent("دی ۱۴۰۵");

    await userEvent.keyboard("{ArrowUp}");
    expect(day("۲۵ آذر ۱۴۰۵")).toHaveFocus();
  });

  it("moves by month with Page Up and Page Down, keeping the day in the month", async () => {
    // Arrange
    renderCalendar({ value: { year: 1405, month: 6, day: 31 } });

    // Act
    await userEvent.keyboard("{PageDown}");

    // Assert
    expect(day("۳۰ مهر ۱۴۰۵")).toHaveFocus();

    await userEvent.keyboard("{PageUp}");
    expect(day("۳۰ شهریور ۱۴۰۵")).toHaveFocus();
  });

  it("goes to the start and end of the week with Home and End", async () => {
    // Arrange
    renderCalendar();

    // Act & Assert
    await userEvent.keyboard("{Home}");
    expect(day("۲۱ آذر ۱۴۰۵")).toHaveFocus();

    await userEvent.keyboard("{End}");
    expect(day("۲۷ آذر ۱۴۰۵")).toHaveFocus();
  });

  it("picks the focused day with Enter", async () => {
    // Arrange
    const { onSelect } = renderCalendar();

    // Act
    await userEvent.keyboard("{ArrowLeft}{Enter}");

    // Assert
    expect(onSelect).toHaveBeenCalledWith({ year: 1405, month: 9, day: 27 });
  });

  it("picks a day with a click", async () => {
    // Arrange
    const { onSelect } = renderCalendar();

    // Act
    await userEvent.click(day("۳ آذر ۱۴۰۵"));

    // Assert
    expect(onSelect).toHaveBeenCalledWith({ year: 1405, month: 9, day: 3 });
  });

  it("closes with Escape", async () => {
    // Arrange
    const { onClose } = renderCalendar();

    // Act
    await userEvent.keyboard("{Escape}");

    // Assert
    expect(onClose).toHaveBeenCalled();
  });

  it("disables days outside min and max", () => {
    // Arrange & Act
    renderCalendar({
      min: { year: 1405, month: 9, day: 10 },
      max: { year: 1405, month: 9, day: 28 },
    });

    // Assert
    expect(day("۹ آذر ۱۴۰۵")).toBeDisabled();
    expect(day("۱۰ آذر ۱۴۰۵")).toBeEnabled();
    expect(day("۲۸ آذر ۱۴۰۵")).toBeEnabled();
    expect(day("۲۹ آذر ۱۴۰۵")).toBeDisabled();
  });

  it("picks today with the today button", async () => {
    // Arrange
    const { onSelect } = renderCalendar({ value: { year: 1400, month: 1, day: 1 } });

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Today" }));

    // Assert
    expect(onSelect).toHaveBeenCalledWith(today);
  });

  it("shows the clear button only when clearing is possible", async () => {
    // Arrange
    const onClear = jest.fn();

    renderCalendar({ onClear });

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    // Assert
    expect(onClear).toHaveBeenCalled();
  });

  it("has no clear button without onClear", () => {
    // Arrange & Act
    renderCalendar();

    // Assert
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("keeps a day to move from after picking a year without that day", async () => {
    // Arrange: 30 Esfand exists in 1403 but not in 1404.
    renderCalendar({ value: { year: 1403, month: 12, day: 30 } });

    // Act
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Year" }), "1404");

    // Assert
    expect(day("۲۹ اسفند ۱۴۰۴")).toHaveAttribute("tabindex", "0");
  });
});
