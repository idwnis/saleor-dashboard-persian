import {
  addJalaliDays,
  addJalaliMonths,
  compareJalali,
  formatJalaliText,
  gregorianToJalali,
  type JalaliDate,
  jalaliMonthLength,
  jalaliMonthName,
  jalaliToGregorian,
  jalaliWeekdayIndex,
  parseJalaliText,
  todayJalali,
  toPersianDigits,
} from "./jalali";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("gregorianToJalali", () => {
  it.each<[string, JalaliDate]>([
    ["2026-03-21", { year: 1405, month: 1, day: 1 }],
    ["2025-03-20", { year: 1403, month: 12, day: 30 }],
    ["2025-03-21", { year: 1404, month: 1, day: 1 }],
    ["2030-03-20", { year: 1408, month: 12, day: 30 }],
    ["2026-12-17", { year: 1405, month: 9, day: 26 }],
    ["2026-12-31T00:00:00+00:00", { year: 1405, month: 10, day: 10 }],
  ])("converts %s", (iso, expected) => {
    // Arrange & Act
    const result = gregorianToJalali(iso);

    // Assert
    expect(result).toEqual(expected);
  });

  it.each(["2026-02-30", "", "2026-13-01", "abc"])("rejects %j", iso => {
    // Arrange & Act
    const result = gregorianToJalali(iso);

    // Assert
    expect(result).toBeNull();
  });
});

describe("jalaliToGregorian", () => {
  it.each<[JalaliDate, string]>([
    [{ year: 1403, month: 12, day: 30 }, "2025-03-20"],
    [{ year: 1405, month: 9, day: 26 }, "2026-12-17"],
    [{ year: 1405, month: 10, day: 1 }, "2026-12-22"],
    [{ year: 1405, month: 1, day: 1 }, "2026-03-21"],
  ])("converts %j", (date, expected) => {
    // Arrange & Act
    const result = jalaliToGregorian(date);

    // Assert
    expect(result).toBe(expected);
  });

  it.each<JalaliDate>([
    { year: 1404, month: 12, day: 30 },
    { year: 1405, month: 7, day: 31 },
    { year: 1405, month: 13, day: 1 },
    { year: 1405, month: 1, day: 0 },
  ])("rejects %j", date => {
    // Arrange & Act
    const result = jalaliToGregorian(date);

    // Assert
    expect(result).toBeNull();
  });

  it("round-trips every day from 2020 to 2035", () => {
    // Arrange
    const start = Date.UTC(2020, 0, 1);
    const end = Date.UTC(2035, 11, 31);
    const mismatches: string[] = [];

    // Act
    for (let time = start; time <= end; time += DAY_MS) {
      const iso = new Date(time).toISOString().slice(0, 10);
      const jalali = gregorianToJalali(iso);

      if (!jalali || jalaliToGregorian(jalali) !== iso) {
        mismatches.push(iso);
      }
    }

    // Assert
    expect(mismatches).toEqual([]);
  });
});

describe("parseJalaliText", () => {
  it.each<[string, JalaliDate]>([
    ["۱۴۰۵/۰۹/۲۶", { year: 1405, month: 9, day: 26 }],
    ["1405-9-26", { year: 1405, month: 9, day: 26 }],
    ["١٤٠٥.٠٩.٢٦", { year: 1405, month: 9, day: 26 }],
    [" 1405 09 26 ", { year: 1405, month: 9, day: 26 }],
    ["1403/12/30", { year: 1403, month: 12, day: 30 }],
  ])("reads %j", (text, expected) => {
    // Arrange & Act
    const result = parseJalaliText(text);

    // Assert
    expect(result).toEqual(expected);
  });

  it.each(["", "۱۴۰۵/۰۹", "1404/12/30", "abc", "05/09/26", "1405/09/26/1"])("rejects %j", text => {
    // Arrange & Act
    const result = parseJalaliText(text);

    // Assert
    expect(result).toBeNull();
  });
});

describe("formatting", () => {
  it("writes the field text with Persian digits", () => {
    // Arrange & Act
    const result = formatJalaliText({ year: 1405, month: 1, day: 5 });

    // Assert
    expect(result).toBe("۱۴۰۵/۰۱/۰۵");
  });

  it("turns Latin digits into Persian ones", () => {
    // Arrange & Act
    const result = toPersianDigits("9 ساعت پیش، 2026");

    // Assert
    expect(result).toBe("۹ ساعت پیش، ۲۰۲۶");
  });

  it("names months in Persian", () => {
    // Arrange & Act & Assert
    expect(jalaliMonthName(1)).toBe("فروردین");
    expect(jalaliMonthName(9)).toBe("آذر");
    expect(jalaliMonthName(12)).toBe("اسفند");
  });
});

describe("calendar arithmetic", () => {
  it("knows month lengths, including leap Esfand", () => {
    // Arrange & Act & Assert
    expect(jalaliMonthLength(1405, 1)).toBe(31);
    expect(jalaliMonthLength(1405, 7)).toBe(30);
    expect(jalaliMonthLength(1403, 12)).toBe(30);
    expect(jalaliMonthLength(1404, 12)).toBe(29);
    expect(jalaliMonthLength(1408, 12)).toBe(30);
  });

  it("counts weekdays from Saturday", () => {
    // Arrange & Act & Assert
    expect(jalaliWeekdayIndex({ year: 1405, month: 9, day: 26 })).toBe(5);
    expect(jalaliWeekdayIndex({ year: 1405, month: 1, day: 1 })).toBe(0);
  });

  it("adds months, keeping the day inside the month", () => {
    // Arrange & Act & Assert
    expect(addJalaliMonths({ year: 1405, month: 6, day: 31 }, 1)).toEqual({
      year: 1405,
      month: 7,
      day: 30,
    });
    expect(addJalaliMonths({ year: 1405, month: 1, day: 10 }, -1)).toEqual({
      year: 1404,
      month: 12,
      day: 10,
    });
  });

  it("adds days across the year end", () => {
    // Arrange & Act & Assert
    expect(addJalaliDays({ year: 1403, month: 12, day: 30 }, 1)).toEqual({
      year: 1404,
      month: 1,
      day: 1,
    });
    expect(addJalaliDays({ year: 1405, month: 9, day: 26 }, -26)).toEqual({
      year: 1405,
      month: 8,
      day: 30,
    });
  });

  it("compares dates", () => {
    // Arrange
    const earlier: JalaliDate = { year: 1405, month: 9, day: 26 };
    const later: JalaliDate = { year: 1405, month: 10, day: 1 };

    // Act & Assert
    expect(compareJalali(earlier, later)).toBeLessThan(0);
    expect(compareJalali(later, earlier)).toBeGreaterThan(0);
    expect(compareJalali(earlier, { ...earlier })).toBe(0);
  });

  it("reads today from the local calendar day", () => {
    // Arrange
    const now = new Date(2026, 11, 17, 23, 30);

    // Act
    const result = todayJalali(now);

    // Assert
    expect(result).toEqual({ year: 1405, month: 9, day: 26 });
  });
});
