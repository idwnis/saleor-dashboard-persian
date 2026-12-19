import { Locale, RawLocaleProvider } from "@dashboard/components/Locale/Locale";
import { ThemeWrapper } from "@test/themeWrapper";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { DateInput, type DateInputEvent } from "./DateInput";
import { DateRangeInput } from "./DateRangeInput";

const renderIn = (locale: Locale, ui: React.ReactElement): ReturnType<typeof render> =>
  render(
    <ThemeWrapper>
      <RawLocaleProvider value={{ locale, setLocale: () => undefined }}>{ui}</RawLocaleProvider>
    </ThemeWrapper>,
  );

// Macaw gives its inputs role="input", so find the Jalali text boxes by their keyboard hint.
const textBoxes = (): HTMLInputElement[] =>
  Array.from(document.querySelectorAll<HTMLInputElement>('input[inputmode="numeric"]'));

const textBox = (): HTMLInputElement => textBoxes()[0];

const lastEvent = (onChange: jest.Mock): DateInputEvent =>
  onChange.mock.calls[onChange.mock.calls.length - 1][0];

describe("DateInput in English", () => {
  it("is the browser's date input, unchanged", async () => {
    // Arrange
    const seen: Array<{ value: string; isNativeInput: boolean }> = [];
    const onChange = jest.fn((event: DateInputEvent) =>
      seen.push({
        value: event.target.value,
        isNativeInput: event.target instanceof HTMLInputElement,
      }),
    );
    const { container } = renderIn(
      Locale.EN,
      <DateInput type="date" name="startDate" value="2026-12-17" onChange={onChange} />,
    );
    const input = container.querySelector("input");

    // Act
    if (!input) {
      throw new Error("no input");
    }

    fireEvent.change(input, { target: { value: "2026-12-18" } });

    // Assert
    expect(input).toHaveAttribute("type", "date");
    expect(seen).toEqual([{ value: "2026-12-18", isNativeInput: true }]);
  });

  it("is the browser's date and time input for datetime-local", () => {
    // Arrange & Act
    const { container } = renderIn(
      Locale.EN,
      <DateInput type="datetime-local" value="2026-12-17T09:30" onChange={jest.fn()} />,
    );

    // Assert
    expect(container.querySelector("input")).toHaveAttribute("type", "datetime-local");
  });

  it("is the browser's range input for ranges", () => {
    // Arrange & Act
    const { container } = renderIn(
      Locale.EN,
      <DateRangeInput type="date" value={["2026-12-01", "2026-12-17"]} onChange={jest.fn()} />,
    );

    // Assert
    const inputs = container.querySelectorAll("input");

    expect(inputs).toHaveLength(2);
    expect(inputs[0]).toHaveAttribute("type", "date");
  });
});

describe("DateInput in Persian", () => {
  it("shows the Jalali date with Persian digits", () => {
    // Arrange & Act
    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={jest.fn()} />);

    // Assert
    expect(textBox()).toHaveValue("۱۴۰۵/۰۹/۲۶");
  });

  it("reads only the date of a stored value with a time", () => {
    // Arrange & Act
    renderIn(
      Locale.FA,
      <DateInput type="date" value="2026-12-31T00:00:00+00:00" onChange={jest.fn()} />,
    );

    // Assert
    expect(textBox()).toHaveValue("۱۴۰۵/۱۰/۱۰");
  });

  it("sends the Gregorian date when a whole date is typed", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(Locale.FA, <DateInput type="date" name="startDate" value="" onChange={onChange} />);

    // Act
    await userEvent.type(textBox(), "1405/10/01");

    // Assert
    expect(lastEvent(onChange).target).toEqual({
      name: "startDate",
      value: "2026-12-22",
      validity: { badInput: false },
    });
    expect(lastEvent(onChange).currentTarget).toEqual(lastEvent(onChange).target);
  });

  it("reports a half-typed date like the browser's date input does", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={onChange} />);

    // Act: leaves ۱۴۰۵/۰۹, which has no day.
    await userEvent.type(textBox(), "{backspace}{backspace}{backspace}");
    await userEvent.tab();

    // Assert
    expect(lastEvent(onChange).target).toEqual({
      name: "",
      value: "",
      validity: { badInput: true },
    });
    expect(screen.getByText("Enter a date such as 1405/09/26")).toBeInTheDocument();
  });

  it("sends no change while an empty field is half typed, and tells on leaving it", async () => {
    // Arrange
    const onChange = jest.fn();
    const onBlur = jest.fn();

    renderIn(
      Locale.FA,
      <DateInput type="date" name="endDate" value="" onChange={onChange} onBlur={onBlur} />,
    );

    // Act
    await userEvent.type(textBox(), "۱۴۰۵/۱۰");
    await userEvent.tab();

    // Assert: like the browser's date input, the value stays empty, so nothing changed.
    expect(onChange).not.toHaveBeenCalled();
    expect(lastEvent(onBlur).currentTarget).toEqual({
      name: "endDate",
      value: "",
      validity: { badInput: true },
    });
  });

  it("names the calendar for screen readers", async () => {
    // Arrange
    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={jest.fn()} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Choose a date" }));

    // Assert
    expect(screen.getByRole("dialog", { name: "Calendar" })).toBeInTheDocument();
  });

  it("keeps the layout props the page gives the field", () => {
    // Arrange & Act
    renderIn(
      Locale.FA,
      <DateInput type="date" value="" onChange={jest.fn()} placeholder="تاریخ شروع" />,
    );

    // Assert
    expect(textBox()).toHaveAttribute("placeholder", "تاریخ شروع");
  });

  it("rewrites a typed date with Persian digits when the field is left", async () => {
    // Arrange
    renderIn(Locale.FA, <DateInput type="date" value="" onChange={jest.fn()} />);

    // Act
    await userEvent.type(textBox(), "1405-9-20");
    await userEvent.tab();

    // Assert
    expect(textBox()).toHaveValue("۱۴۰۵/۰۹/۲۰");
  });

  it("closes the calendar when its button is pressed again", async () => {
    // Arrange
    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={jest.fn()} />);

    const button = screen.getByRole("button", { name: "Choose a date" });

    await userEvent.click(button);

    // Act
    await userEvent.click(button);

    // Assert
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("renders a range with a missing end", () => {
    // Arrange & Act
    renderIn(
      Locale.FA,
      <DateRangeInput
        type="date"
        value={["2026-12-17", undefined] as unknown as [string, string]}
        onChange={jest.fn()}
      />,
    );

    // Assert
    expect(textBoxes().map(box => box.value)).toEqual(["۱۴۰۵/۰۹/۲۶", ""]);
  });

  it("does not show the date error while typing", async () => {
    // Arrange
    renderIn(Locale.FA, <DateInput type="date" value="" onChange={jest.fn()} />);

    // Act
    await userEvent.type(textBox(), "۱۴۰۵/۱۰");

    // Assert
    expect(screen.queryByText("Enter a date such as 1405/09/26")).not.toBeInTheDocument();
  });

  it("sends an empty value when cleared", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={onChange} />);

    // Act
    await userEvent.clear(textBox());

    // Assert
    expect(lastEvent(onChange).target.value).toBe("");
    expect(lastEvent(onChange).target.validity.badInput).toBe(false);
  });

  it("follows a new value from outside, replacing half-typed text", async () => {
    // Arrange
    const { rerender } = renderIn(
      Locale.FA,
      <DateInput type="date" value="" onChange={jest.fn()} />,
    );

    await userEvent.type(textBox(), "۱۴۰۵/۱");

    // Act
    rerender(
      <ThemeWrapper>
        <RawLocaleProvider value={{ locale: Locale.FA, setLocale: () => undefined }}>
          <DateInput type="date" value="2026-03-21" onChange={jest.fn()} />
        </RawLocaleProvider>
      </ThemeWrapper>,
    );

    // Assert
    expect(textBox()).toHaveValue("۱۴۰۵/۰۱/۰۱");
  });

  it("picks a day from the calendar and returns focus to the calendar button", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={onChange} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Choose a date" }));
    await userEvent.click(screen.getByRole("button", { name: "۲۷ آذر ۱۴۰۵" }));

    // Assert
    expect(lastEvent(onChange).target.value).toBe("2026-12-18");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a date" })).toHaveFocus();
  });

  it("round-trips: picking the saved day again sends the same value", async () => {
    // Arrange
    const Controlled = (): React.ReactNode => {
      const [value, setValue] = useState("2026-12-17");

      return (
        <>
          <DateInput type="date" value={value} onChange={event => setValue(event.target.value)} />
          <output>{value}</output>
        </>
      );
    };

    renderIn(Locale.FA, <Controlled />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Choose a date" }));
    await userEvent.click(screen.getByRole("button", { name: "۲۶ آذر ۱۴۰۵" }));

    // Assert
    expect(screen.getByRole("status")).toHaveTextContent("2026-12-17");
    expect(textBox()).toHaveValue("۱۴۰۵/۰۹/۲۶");
  });

  it("clears from the calendar", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(Locale.FA, <DateInput type="date" value="2026-12-17" onChange={onChange} />);

    // Act
    await userEvent.click(screen.getByRole("button", { name: "Choose a date" }));
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    // Assert
    expect(lastEvent(onChange).target.value).toBe("");
    expect(textBox()).toHaveValue("");
  });

  it("shows a date and time and sends them together", async () => {
    // Arrange
    const onChange = jest.fn();
    const { container } = renderIn(
      Locale.FA,
      <DateInput type="datetime-local" name="from" value="2026-12-17T09:30" onChange={onChange} />,
    );
    const time = container.querySelector<HTMLInputElement>('input[type="time"]');

    if (!time) {
      throw new Error("no time input");
    }

    // Act
    fireEvent.change(time, { target: { value: "10:15" } });

    // Assert
    expect(textBox()).toHaveValue("۱۴۰۵/۰۹/۲۶");
    expect(lastEvent(onChange).target).toEqual({
      name: "from",
      value: "2026-12-17T10:15",
      validity: { badInput: false },
    });
  });

  it("leaves the time box empty when it is cleared, and uses midnight", async () => {
    // Arrange
    const onChange = jest.fn();
    const { container } = renderIn(
      Locale.FA,
      <DateInput type="datetime-local" value="2026-12-17T09:30" onChange={onChange} />,
    );
    const time = container.querySelector<HTMLInputElement>('input[type="time"]');

    if (!time) {
      throw new Error("no time input");
    }

    // Act
    fireEvent.change(time, { target: { value: "" } });

    // Assert
    expect(lastEvent(onChange).target.value).toBe("2026-12-17T00:00");
    expect(time).toHaveValue("");
  });

  it("keeps the latest time after the date is cleared", async () => {
    // Arrange
    const Controlled = (): React.ReactElement => {
      const [value, setValue] = useState("2026-12-17T09:30");

      return (
        <>
          <button type="button" onClick={() => setValue("2026-12-17T14:00")}>
            later
          </button>
          <DateInput
            type="datetime-local"
            value={value}
            onChange={event => setValue(event.target.value)}
          />
        </>
      );
    };
    const { container } = renderIn(Locale.FA, <Controlled />);

    await userEvent.click(screen.getByRole("button", { name: "later" }));

    // Act
    await userEvent.clear(textBox());

    // Assert
    expect(container.querySelector('input[type="time"]')).toHaveValue("14:00");
  });

  it("uses midnight when only a date is given for a date and time", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(Locale.FA, <DateInput type="datetime-local" value="" onChange={onChange} />);

    // Act
    await userEvent.type(textBox(), "1405/09/26");

    // Assert
    expect(lastEvent(onChange).target.value).toBe("2026-12-17T00:00");
  });

  it("shows two Jalali fields for a range", async () => {
    // Arrange
    const onChange = jest.fn();

    renderIn(
      Locale.FA,
      <DateRangeInput type="date" value={["2026-12-01", ""]} onChange={onChange} />,
    );

    const [from, to] = textBoxes();

    // Act
    await userEvent.type(to, "1405/09/26");

    // Assert
    expect(from).toHaveValue("۱۴۰۵/۰۹/۱۰");
    expect(onChange).toHaveBeenLastCalledWith(["2026-12-01", "2026-12-17"]);
  });
});
