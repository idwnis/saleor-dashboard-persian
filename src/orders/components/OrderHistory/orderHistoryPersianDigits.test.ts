import fa from "@locale/fa.json";
import { IntlMessageFormat } from "intl-messageformat";

describe("Persian relative times in the order history", () => {
  it.each([
    ["cIoOf0", { minutes: 5 }, "۵ دقیقه پیش"],
    ["puYVLm", { hours: 9 }, "۹ ساعت پیش"],
    ["pSFOFy", { days: 3 }, "۳ روز پیش"],
  ])("%s uses Persian digits", (id, values, expected) => {
    // Arrange
    const message = new IntlMessageFormat(fa[id as keyof typeof fa].string, "fa");

    // Act
    const result = message.format(values);

    // Assert
    expect(result).toBe(expected);
  });
});
