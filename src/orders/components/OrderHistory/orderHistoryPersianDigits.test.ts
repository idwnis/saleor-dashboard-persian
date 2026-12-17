import fa from "@locale/fa.json";
import type * as ReactIntl from "react-intl";

// Jest maps "react-intl" to a mock that returns the English default; the full path reaches the real one.
const { createIntl } = jest.requireActual<typeof ReactIntl>("react-intl/index.js");

describe("Persian relative times in the order history", () => {
  it.each([
    ["cIoOf0", { minutes: 5 }, "۵ دقیقه پیش"],
    ["puYVLm", { hours: 9 }, "۹ ساعت پیش"],
    ["pSFOFy", { days: 3 }, "۳ روز پیش"],
  ])("%s uses Persian digits", (id, values, expected) => {
    // Arrange
    const { formatters } = createIntl({ locale: "fa" });
    const message = formatters.getMessageFormat(fa[id as keyof typeof fa].string, "fa");

    // Act
    const result = message.format(values);

    // Assert
    expect(result).toBe(expected);
  });
});
