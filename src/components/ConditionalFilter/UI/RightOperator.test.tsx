import { jalaliTextBoxes, PersianWrapper } from "@test/persianWrapper";
import Wrapper from "@test/wrapper";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { FilterEventEmitter } from "./EventEmitter";
import { RightOperator } from "./RightOperator";

const intersectionObserverMock = (): { observe: () => null; unobserve: () => null } => ({
  observe: (): null => null,
  unobserve: (): null => null,
});

window.IntersectionObserver = jest.fn().mockImplementation(intersectionObserverMock);

const rangeCondition = {
  label: "between",
  value: "between",
} as const;

describe("RightOperator", () => {
  it("keeps date-between start and end on one row", () => {
    // Arrange & Act
    render(
      <RightOperator
        index={0}
        selected={{
          value: ["", ""],
          conditionValue: { ...rangeCondition, type: "date.range" },
        }}
        emitter={new FilterEventEmitter()}
        error={false}
        helperText=""
        disabled={false}
        layout="panel"
      />,
      { wrapper: Wrapper },
    );

    // Assert
    expect(screen.getAllByTestId("right-0")[0].closest("[data-range-layout]")).toHaveAttribute(
      "data-range-size",
      "date",
    );
  });

  it("uses the product picker for the static Products filter before options load", () => {
    // Arrange & Act
    render(
      <RightOperator
        index={0}
        selected={{
          conditionValue: { type: "multiselect", label: "in", value: "input-2" },
          loading: true,
          value: [],
          options: [],
        }}
        emitter={new FilterEventEmitter()}
        error={false}
        helperText=""
        disabled={false}
        layout="panel"
        leftType="products"
      />,
      { wrapper: Wrapper },
    );

    // Assert
    expect(screen.getByTestId("right-0").closest("[data-product-reference]")).toBeInTheDocument();
  });

  it("uses the product picker when options carry product fields", () => {
    // Arrange & Act
    render(
      <RightOperator
        index={0}
        selected={{
          conditionValue: { type: "multiselect", label: "in", value: "input-2" },
          loading: false,
          value: [],
          options: [
            {
              label: "Apple Juice",
              value: "apple",
              slug: "apple-juice",
              productName: "Apple Juice",
              productThumbnailUrl: "https://example.com/apple.png",
            },
          ],
        }}
        emitter={new FilterEventEmitter()}
        error={false}
        helperText=""
        disabled={false}
        layout="panel"
      />,
      { wrapper: Wrapper },
    );

    // Assert
    expect(screen.getByTestId("right-0").closest("[data-product-reference]")).toBeInTheDocument();
  });

  it("keeps datetime-between start and end on one row", () => {
    // Arrange & Act
    render(
      <RightOperator
        index={1}
        selected={{
          value: ["", ""],
          conditionValue: { ...rangeCondition, type: "datetime.range" },
        }}
        emitter={new FilterEventEmitter()}
        error={false}
        helperText=""
        disabled={false}
        layout="panel"
      />,
      { wrapper: Wrapper },
    );

    // Assert
    expect(screen.getAllByTestId("right-1")[0].closest("[data-range-layout]")).toHaveAttribute(
      "data-range-size",
      "datetime",
    );
  });

  describe("in Persian", () => {
    it("filters by a Jalali date, sending the Gregorian one", async () => {
      // Arrange
      const emitter = new FilterEventEmitter();
      const changeRightOperator = jest.spyOn(emitter, "changeRightOperator");

      render(
        <RightOperator
          index={0}
          selected={{
            value: "",
            conditionValue: { label: "lower", value: "input-1", type: "date" },
          }}
          emitter={emitter}
          error={false}
          helperText=""
          disabled={false}
          layout="panel"
        />,
        { wrapper: PersianWrapper },
      );

      // Act
      await userEvent.type(jalaliTextBoxes()[0], "1405/10/01");

      // Assert
      expect(changeRightOperator).toHaveBeenLastCalledWith(0, "2026-12-22");
    });

    it("filters by a Jalali date range", async () => {
      // Arrange
      const emitter = new FilterEventEmitter();
      const changeRightOperator = jest.spyOn(emitter, "changeRightOperator");

      render(
        <RightOperator
          index={0}
          selected={{
            value: ["2026-12-01", ""],
            conditionValue: { ...rangeCondition, type: "date.range" },
          }}
          emitter={emitter}
          error={false}
          helperText=""
          disabled={false}
          layout="panel"
        />,
        { wrapper: PersianWrapper },
      );

      const [from, to] = jalaliTextBoxes();

      // Act
      await userEvent.type(to, "1405/09/26");

      // Assert
      expect(from).toHaveValue("۱۴۰۵/۰۹/۱۰");
      expect(changeRightOperator).toHaveBeenLastCalledWith(0, ["2026-12-01", "2026-12-17"]);
    });
  });
});
