# Jalali calendar in the Persian dashboard: design

Approved by the user on 2026-12-17.

## Intent

A staff member using the dashboard in Persian never reads or picks a Gregorian date. Dates in tables are already Jalali; date fields and a few displays are not. This came out of the WooCommerce comparison as a gap to close before shipping by province, SMS and mobile login.

## Goals

- Every date field shows and accepts Jalali dates in Persian, typed or picked.
- Every date shown in Persian is Jalali with Persian digits.
- Values sent to the API are unchanged: the same `YYYY-MM-DD` / `YYYY-MM-DDTHH:mm` strings the native inputs produce today.
- English and every other language keep today's native inputs and displays.

## Non-goals and anti-goals

- No change to exported CSV/Excel files (produced by the Saleor server).
- No change to time-of-day inputs (hour:minute), which do not depend on the calendar.
- Anti-goal: a date that moves by one day after saving, in any time zone.
- Anti-goal: a heavy date-picker dependency.

## Approaches

1. **Intl's `persian` calendar plus our own picker (chosen).** No new dependency. Tables already use Intl, so the picker and the tables can never disagree. Leap years 1403 and 1408 are correct on current ICU (checked: 2025-03-20 is 30 Esfand 1403).
2. **jalaali-js for conversion plus our own picker.** Tiny and maintained (2.0.1, updated 2026-08), but a second source of truth beside Intl.
3. **A ready Jalali picker (MUI X with a Jalali adapter, react-multi-date-picker).** Heavy, brings its own look, more to keep in step with macaw-ui.

## Design

### Conversion (`src/components/JalaliDate/jalali.ts`)

- Gregorian `YYYY-MM-DD` to Jalali parts via `Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { timeZone: "UTC" })` on `Date.UTC(...)`: pure calendar-day mapping, no local time zone.
- Jalali to Gregorian: estimate (`jy + 621`, day of year), then step by days with the forward conversion until it matches. Invalid Jalali dates (day 31 in months 7 to 12, 30 Esfand in a common year) return null.
- Parsing typed text: Persian, Arabic-Indic or Latin digits; `/`, `-`, `.` or spaces as separators; year-month-day order.
- Formatting: `۱۴۰۵/۰۹/۲۶` in the field; month names from Intl (`fa-u-ca-persian`).

### The field (`JalaliDateInput`)

- Same props shape as the macaw `Input` usages it replaces: `value` / `onChange` with Gregorian `YYYY-MM-DD`, plus label, error, helperText, disabled, name, min/max where used.
- In a locale other than Persian it renders the original `<Input type="date">`, unchanged.
- In Persian: a text box showing `۱۴۰۵/۰۹/۲۶` and a calendar button. Typing a complete valid date emits the Gregorian value; an incomplete or impossible date shows an error and emits nothing until fixed; emptying the field emits `""`.
- A `datetime-local` wrapper (`JalaliDateTimeInput`) combines the Jalali date field with a native time input and emits `YYYY-MM-DDTHH:mm`.

### The calendar

- Opens under the field (popover); full width from the bottom on phone width.
- Header: month and year (آذر ۱۴۰۵), previous/next month buttons, year choice.
- Weeks start on Saturday, which sits in the rightmost column in RTL; Fridays dimmed; today ringed; selected day filled.
- «امروز» and «پاک کردن» buttons.
- Persian digits throughout.
- Keyboard: arrow keys move by day (mirrored for RTL), Page Up/Down by month, Home/End to week start/end, Enter picks, Esc closes and returns focus to the field. ARIA grid with each day labelled in full (for example «۲۶ آذر ۱۴۰۵»).

### Places that change (Persian only)

List filters (`ConditionalFilter/UI/RightOperator.tsx`), `DateTimeField`, `DateTimeTimezoneField`, date attributes (`Attributes/AttributeRow.tsx`), discount dates (`DiscountDates`), gift card expiry (create and update), the variant generator's required attributes, and a channel's automatic checkout completion.

### Display fixes (Persian only)

- `components/Date/DateTime.tsx` and `Date.tsx` (moment, which prints Gregorian with Persian month names): use Intl in Persian.
- "What's new" (ripples) uses the browser's default locale: use the dashboard's locale.
- Relative times ("9 ساعت پیش") use Persian digits.

## Tests

- Conversions: Nowruz across several years, leap years (1403, 1408), month ends, invalid dates, digit and separator variants, round-trip of every day across several years.
- The field: typing, picking, clearing, error state, English renders the native input.
- Round-trip: a saved value comes back unchanged.

## Left to the builder

Component file layout, exact styling within macaw-ui, which existing tests need updating.
