# Jalali Calendar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In Persian, every date field shows and accepts Jalali dates and every date shown is Jalali, while API values and other languages stay exactly as today.

**Architecture:** Pure conversion helpers on top of Intl's `persian` calendar; a `JalaliCalendar` grid and a `JalaliDateInput` text field built on macaw-ui-next; `DateInput` / `DateRangeInput` wrappers that render today's macaw `Input` / `RangeInput` in every language but Persian, and the Jalali field in Persian. The wrappers speak the native inputs' strings (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`), so callers' conversion and time-zone code is untouched.

**Tech Stack:** React 18, TypeScript (strict), `@saleor/macaw-ui-next` (Input, RangeInput, Popover, Box, Text, Button), lucide-react icons, CSS Modules, react-intl, Jest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-17-jalali-calendar-design.md`

## Global Constraints

- No new runtime dependency.
- Persian is `Locale.FA` (`"fa"`) from `src/components/Locale/Locale.tsx`; read it with `useLocale()` from `@dashboard/hooks/useLocale`. Every behaviour change is behind `locale === Locale.FA`.
- Values emitted are Gregorian `YYYY-MM-DD` (date) or `YYYY-MM-DDTHH:mm` (date and time), exactly as the native inputs emit. Conversion never goes through the browser's local time zone (always `timeZone: "UTC"` on `Date.UTC(...)`).
- Field text format: `۱۴۰۵/۰۹/۲۶` (Persian digits, zero-padded month and day, `/`).
- Typed input accepts Persian (`۰-۹`), Arabic-Indic (`٠-٩`) and Latin digits; separators `/`, `-`, `.`, space; order year, month, day.
- Week starts Saturday; Friday dimmed.
- Repo rules (CLAUDE.md): macaw-ui-next only, lucide-react icons, CSS Modules, strict TS with no `@ts-strict-ignore` in new files, named exports, no barrels, react-intl for text, a colocated `*.stories.tsx` for new UI components, `// Arrange / Act / Assert` in tests.
- Run only touched Jest files locally: `pnpm run test:quiet <file>` (the full suite hangs on this Mac). `pnpm` needs the corepack shim on PATH.

## Review Focus

1. A stored value that carries a time or zone (`2026-12-31T00:00:00+00:00`) given to a date field: show the date of its first 10 characters, never shift a day. Test in Task 1 (`gregorianToJalali` takes the first 10 chars) and Task 3.
2. The form resets the value from outside (discard, server reload) while the field holds half-typed text: the text follows the new value. Test in Task 3.
3. Leap and year-end days: 30 Esfand 1403 and 1408 are valid, 30 Esfand 1404 is not; navigating from Esfand to Farvardin changes the year. Tests in Tasks 1 and 2.
4. Arrow keys in RTL: ArrowLeft moves to the next day, ArrowRight to the previous. Test in Task 2.
5. A half-typed or impossible date: the field reports `""` with `validity.badInput: true` (as a native date input does), so the discount form's incomplete-field tracking keeps working. Test in Task 3.

---

### Task 1: Conversions

**Files:**

- Create: `src/components/JalaliDate/jalali.ts`
- Test: `src/components/JalaliDate/jalali.test.ts`

**Interfaces:**

- Produces:
  - `interface JalaliDate { year: number; month: number; day: number }` (month 1 to 12)
  - `gregorianToJalali(iso: string): JalaliDate | null`: reads the first 10 chars as `YYYY-MM-DD`; null if not a real date.
  - `jalaliToGregorian(date: JalaliDate): string | null`: `YYYY-MM-DD`, null if the Jalali date does not exist.
  - `jalaliMonthLength(year: number, month: number): number`
  - `parseJalaliText(text: string): JalaliDate | null`
  - `formatJalaliText(date: JalaliDate): string` → `۱۴۰۵/۰۹/۲۶`
  - `toPersianDigits(text: string): string`
  - `jalaliMonthName(month: number): string` (Intl `fa-u-ca-persian`, `month: "long"`)
  - `jalaliWeekdayIndex(date: JalaliDate): number` (Saturday 0 … Friday 6)
  - `addJalaliDays(date: JalaliDate, days: number): JalaliDate`, `addJalaliMonths(date: JalaliDate, months: number): JalaliDate` (day clamped to month length)
  - `compareJalali(a: JalaliDate, b: JalaliDate): number`
  - `todayJalali(now?: Date): JalaliDate` (browser-local calendar day, as native inputs use)

- [ ] **Step 1: Write the failing tests**

```ts
it.each([
  ["2026-03-21", { year: 1405, month: 1, day: 1 }],
  ["2025-03-20", { year: 1403, month: 12, day: 30 }],
  ["2025-03-21", { year: 1404, month: 1, day: 1 }],
  ["2030-03-20", { year: 1408, month: 12, day: 30 }],
  ["2026-12-17", { year: 1405, month: 9, day: 26 }],
  ["2026-12-31T00:00:00+00:00", { year: 1405, month: 10, day: 10 }],
])("gregorianToJalali(%s)", (iso, expected) => expect(gregorianToJalali(iso)).toEqual(expected));
it("rejects impossible Gregorian input", () => {
  expect(gregorianToJalali("2026-02-30")).toBeNull();
  expect(gregorianToJalali("")).toBeNull();
});
it("jalaliToGregorian inverts known days", () => {
  expect(jalaliToGregorian({ year: 1403, month: 12, day: 30 })).toBe("2025-03-20");
  expect(jalaliToGregorian({ year: 1405, month: 9, day: 26 })).toBe("2026-12-17");
});
it.each([
  { year: 1404, month: 12, day: 30 },
  { year: 1405, month: 7, day: 31 },
  { year: 1405, month: 13, day: 1 },
  { year: 1405, month: 1, day: 0 },
])("jalaliToGregorian rejects %j", date => expect(jalaliToGregorian(date)).toBeNull());
it("round-trips every day from 2020 to 2035", () => {
  // walk Date.UTC day by day; gregorianToJalali then jalaliToGregorian returns the same string
});
it.each([
  ["۱۴۰۵/۰۹/۲۶", { year: 1405, month: 9, day: 26 }],
  ["1405-9-26", { year: 1405, month: 9, day: 26 }],
  ["١٤٠٥.٠٩.٢٦", { year: 1405, month: 9, day: 26 }],
  [" 1405 09 26 ", { year: 1405, month: 9, day: 26 }],
])("parseJalaliText(%s)", (text, expected) => expect(parseJalaliText(text)).toEqual(expected));
it.each(["", "۱۴۰۵/۰۹", "1404/12/30", "abc", "05/09/26"])("parseJalaliText rejects %s", text =>
  expect(parseJalaliText(text)).toBeNull(),
);
it("formats with Persian digits", () =>
  expect(formatJalaliText({ year: 1405, month: 1, day: 5 })).toBe("۱۴۰۵/۰۱/۰۵"));
it("months and weekdays", () => {
  expect(jalaliMonthName(9)).toBe("آذر");
  expect(jalaliMonthLength(1403, 12)).toBe(30);
  expect(jalaliMonthLength(1404, 12)).toBe(29);
  expect(jalaliWeekdayIndex({ year: 1405, month: 9, day: 26 })).toBe(5); // Thursday
  expect(addJalaliMonths({ year: 1405, month: 6, day: 31 }, 1)).toEqual({
    year: 1405,
    month: 7,
    day: 30,
  });
  expect(addJalaliDays({ year: 1403, month: 12, day: 30 }, 1)).toEqual({
    year: 1404,
    month: 1,
    day: 1,
  });
});
```

Parsing requires a 4-digit year (so `05/09/26` is rejected).

- [ ] **Step 2: Run** `pnpm run test:quiet src/components/JalaliDate/jalali.test.ts`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `jalali.ts`.** Forward: `Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(Date.UTC(y, m - 1, d)))`, reject when `Date.UTC` normalises the day (for example Feb 30). Inverse:

```ts
// Farvardin 1 falls on 20 or 21 March of year jy + 621. Start from the estimate and correct.
const dayOfYear = month <= 6 ? (month - 1) * 31 + day : 186 + (month - 7) * 30 + day;
let utc = Date.UTC(year + 621, 2, 20) + (dayOfYear - 1) * DAY_MS;
for (let i = 0; i < 3; i++) {
  const got = toJalali(utc);
  const diff = jalaliDayOfYearDiff(date, got); // in days, using year and dayOfYear
  if (diff === 0) return isoOf(utc);
  utc += diff * DAY_MS;
}
return null;
```

Validity first: month 1 to 12, day 1 to `jalaliMonthLength`; `jalaliMonthLength(y, 12)` is 30 when `jalaliToGregorian`'s forward check of `{y, 12, 30}` lands back on 30 Esfand (compute via the forward conversion of the day after 29 Esfand).

- [ ] **Step 4: Run tests.** Expected: PASS.

- [ ] **Step 5: Commit** `feat: Jalali date conversions on Intl's Persian calendar`.

---

### Task 2: The calendar grid

**Files:**

- Create: `src/components/JalaliDate/JalaliCalendar.tsx`, `JalaliCalendar.module.css`, `JalaliCalendar.stories.tsx`, `messages.ts`
- Test: `src/components/JalaliDate/JalaliCalendar.test.tsx`

**Interfaces:**

- Consumes: Task 1.
- Produces:

```ts
interface JalaliCalendarProps {
  value: JalaliDate | null;
  today: JalaliDate;
  min?: JalaliDate;
  max?: JalaliDate;
  onSelect: (date: JalaliDate) => void;
  onClear?: () => void; // the «پاک کردن» button shows only when given
  onClose: () => void; // Escape
}
export const JalaliCalendar: (props: JalaliCalendarProps) => React.ReactNode;
```

- `messages.ts` (`jalaliDateMessages`): `previousMonth` «ماه قبل», `nextMonth` «ماه بعد», `year` «سال», `today` «امروز», `clear` «پاک کردن», `openCalendar` «باز کردن تقویم», `invalidDate` «تاریخ نامعتبر است», `weekdays` short names ش ی د س چ پ ج (one message each or a single message per day). Default messages in Persian are fine since this UI only renders in Persian; still add the same strings to `locale/fa.json` in Task 6.

- [ ] **Step 1: Write the failing tests** (render with a fixed `today` of 1405/09/26):
  - `shows the month of the value, or of today`: heading text «آذر ۱۴۰۵».
  - `starts weeks on Saturday`: column headers in DOM order ش ی د س چ پ ج; 1 Azar 1405 (a Sunday) is in the second column.
  - `labels days in full for screen readers`: a gridcell button with accessible name «۲۶ آذر ۱۴۰۵», `aria-selected="true"` on the value, `aria-current="date"` on today.
  - `next month from Esfand goes to Farvardin of next year`: value 1403/12/30, click next, heading «فروردین ۱۴۰۴».
  - `ArrowLeft moves to the next day and ArrowRight to the previous`: focus 26, ArrowLeft focuses 27, ArrowRight twice focuses 25; ArrowDown +7; PageDown next month same day (clamped).
  - `Enter selects the focused day`, `Escape calls onClose`.
  - `days outside min and max are disabled`.
  - `today button selects today`; `clear button calls onClear and only shows when given`.

- [ ] **Step 2: Run** `pnpm run test:quiet src/components/JalaliDate/JalaliCalendar.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement.** A `role="grid"` table of six weeks maximum, each day a `<button>` with roving `tabIndex`; header with lucide `ChevronRight` (previous, since RTL) and `ChevronLeft` (next) buttons, month name, and a `<select>` for the year (today ±100 / +20, clamped by min/max, Persian digits). Fridays use a dimmed colour token; today ringed; selected filled. All digits through `toPersianDigits`. Root `dir="rtl"`.

- [ ] **Step 4: Run tests.** Expected: PASS.

- [ ] **Step 5: Commit** `feat: Jalali calendar grid with keyboard and screen reader support`.

---

### Task 3: The fields and the language switch

**Files:**

- Create: `src/components/JalaliDate/JalaliDateInput.tsx`, `JalaliDateInput.module.css`, `JalaliDateInput.stories.tsx`, `src/components/JalaliDate/DateInput.tsx`, `src/components/JalaliDate/DateRangeInput.tsx`
- Test: `src/components/JalaliDate/JalaliDateInput.test.tsx`, `src/components/JalaliDate/DateInput.test.tsx`

**Interfaces:**

- Consumes: Tasks 1 and 2.
- Produces:

```ts
interface DateInputTarget {
  name: string;
  value: string;
  validity: Pick<ValidityState, "badInput">;
}
interface DateInputEvent {
  target: DateInputTarget;
  currentTarget: DateInputTarget;
}
type DateInputProps = Omit<InputProps, "type" | "value" | "onChange" | "onBlur" | "min" | "max"> & {
  type: "date" | "datetime-local";
  value: string;
  min?: string;
  max?: string;
  onChange: (event: DateInputEvent) => void;
  onBlur?: (event: DateInputEvent) => void;
};
export const DateInput: (props: DateInputProps) => React.ReactNode;

type DateRangeInputProps = Omit<RangeInputProps, "type"> & { type: "date" | "datetime-local" };
export const DateRangeInput: (props: DateRangeInputProps) => React.ReactNode;
```

In any language but Persian, `DateInput` renders `<Input {...props} />` with the real event passed straight through (React's `ChangeEvent<HTMLInputElement>` is assignable to `DateInputEvent`), and `DateRangeInput` renders `<RangeInput {...props} />`. In Persian they render `JalaliDateInput` (for `datetime-local`: a `JalaliDateInput` beside a native `type="time"` `Input`, emitting `${date}T${time || "00:00"}`, or `""` when the date is empty).

`JalaliDateInput` props: `name`, `value` (Gregorian, first 10 chars used), `onChange(event: DateInputEvent)`, `onBlur?`, `label`, `error`, `helperText`, `disabled`, `size`, `width`, `min`, `max`, `data-test-id`, `id`.

Behaviour:

- Shows `formatJalaliText(gregorianToJalali(value))`; follows `value` when it changes from outside and differs from what the text parses to.
- On typing: empty → emit `""`, badInput false; parses and converts → emit the Gregorian value, badInput false; anything else → emit `""` with badInput true. Emit only when (value, badInput) changes from the last emitted pair.
- Shows the `invalidDate` message as helper text and error styling while badInput is true and the field is not focused (blur), unless the caller passes its own `helperText`.
- Calendar button (lucide `Calendar`, `aria-label` openCalendar, `aria-haspopup="dialog"`, `aria-expanded`) opens `JalaliCalendar` in a macaw `Popover`; picking closes it and returns focus to the text box; `onClear` given unless the caller marks the field required.
- Under 600px wide, the popover content is fixed to the bottom of the screen at full width (CSS Module media query).
- `inputMode="numeric"`, `dir="rtl"`, `autoComplete="off"`.

- [ ] **Step 1: Write the failing tests**
  - `DateInput` in English (render inside `RawLocaleProvider` with `Locale.EN`): an input of type `date` with value `2026-12-17`; typing fires `onChange` with the native event. Same for `datetime-local`, and `DateRangeInput` renders two `date` inputs.
  - `JalaliDateInput` in Persian: shows `۱۴۰۵/۰۹/۲۶` for `2026-12-17`; shows `۱۴۰۵/۱۰/۱۰` for `2026-12-31T00:00:00+00:00`.
  - Typing `1405/10/01` emits `{ target: { name, value: "2026-12-22", validity: { badInput: false } } }`.
  - Typing `۱۴۰۵/۱۰` emits value `""` with badInput true once, and blur shows «تاریخ نامعتبر است».
  - Clearing emits `""`, badInput false.
  - Re-render with a new `value` while text is half-typed: the text becomes the new date.
  - Picking 27 in the calendar emits `2026-12-18`, closes the calendar, and focus returns to the text box.
  - `datetime-local` in Persian: date `2026-12-17` and time `09:30` → emits `2026-12-17T09:30`; value `2026-12-17T09:30` shows `۱۴۰۵/۰۹/۲۶` and `09:30`.
  - Round-trip: for a value `2026-12-17`, open, pick the selected day again → emits `2026-12-17` unchanged.

- [ ] **Step 2: Run** both test files. Expected: FAIL.
- [ ] **Step 3: Implement** the three components and the story (English and Persian, empty and filled, error).
- [ ] **Step 4: Run tests.** Expected: PASS. Then `pnpm exec oxlint --fix src/components/JalaliDate && pnpm exec oxfmt src/components/JalaliDate`.
- [ ] **Step 5: Commit** `feat: date fields that use the Jalali calendar in Persian`.

---

### Task 4: Use the fields everywhere

**Files (modify; each `Input type="date"` / `"datetime-local"` becomes `DateInput`, each date `RangeInput` becomes `DateRangeInput`; time inputs stay):**

- `src/components/ConditionalFilter/UI/RightOperator.tsx` (date, datetime, date range, datetime range)
- `src/components/DateTimeField/DateTimeField.tsx` (date part)
- `src/components/DateTimeTimezoneField.tsx` (`datetime-local`; keep `min`/`max` and the blur check)
- `src/components/Attributes/AttributeRow.tsx` (DATE)
- `src/discounts/components/DiscountDates/DiscountDates.tsx` (start and end date; retype `handleInputChange`/`handleInputBlur` to take `DateInputEvent` for these two, keep the time inputs on React events; `trackIncompleteInput` takes `{ name, validity }`)
- `src/giftCards/GiftCardCreateDialog/GiftCardCreateExpirySelect/GiftCardCreateExpirySelect.tsx`, `src/giftCards/GiftCardUpdate/GiftCardUpdateExpirySelect/GiftCardUpdateExpirySelect.tsx`
- `src/products/components/ProductVariantGenerator/components/RequiredAttributesSection.tsx` (DATE and DATE_TIME)
- `src/channels/components/ChannelForm/automatic-checkout-complete/AutomaticallyCompleteCheckouts.tsx` (date part)

**Interfaces:** Consumes `DateInput`, `DateRangeInput`, `DateInputEvent` from Task 3.

- [ ] **Step 1:** Add one Persian test to the existing test file of RightOperator, DiscountDates and AttributeRow (or the nearest existing test): with `Locale.FA`, the field shows Jalali text and typing `1405/10/01` produces `2026-12-22` in the handler. Existing English tests stay as they are and must still pass.
- [ ] **Step 2: Run** those files. Expected: the new tests FAIL, the old ones PASS.
- [ ] **Step 3:** Swap the components.
- [ ] **Step 4: Run** the touched test files (and `DiscountDates/incompleteScheduleFields.test.ts`), plus `pnpm exec tsc --noEmit` if memory allows, otherwise leave types to CI. Expected: PASS.
- [ ] **Step 5: Commit** `feat: Jalali date fields across filters, attributes, discounts, gift cards and channels`.

---

### Task 5: Dates still shown in Gregorian

**Files:**

- Modify: `src/components/Date/DateTime.tsx`, `src/components/Date/Date.tsx`, `src/ripples/components/AllRipplesModal.tsx`
- Test: `src/components/Date/DateTime.test.tsx` (create if missing), `src/components/Date/Date.test.tsx` (create if missing)

**Interfaces:** Consumes `toPersianDigits` from Task 1.

- [ ] **Step 1: Write the failing tests** with `Locale.FA` and time zone `Asia/Tehran`: `<DateTime date="2026-12-16T21:37:05Z" plain />` renders text for 26 Azar 1405, 01:07 (Intl `fa`, `dateStyle: "medium", timeStyle: "short"`, contains «آذر» and «۱۴۰۵», not «دسامبر»); the relative label contains Persian digits only (no `[0-9]`). With `Locale.EN` the output equals today's moment output (`Dec 17, 2026 1:07 AM` for the same tz).
- [ ] **Step 2: Run.** Expected: FAIL for Persian.
- [ ] **Step 3: Implement.** In Persian: the title uses `Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: tz })`; the relative label is `toPersianDigits(moment(date).locale("fa").from(currentDate))` rendered inside the same `<time>` / tooltip structure. Ripples: replace `"default"` with the dashboard locale when it is Persian.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `fix: show Jalali dates in Persian on customer orders, the home page, notes and what's new`.

---

### Task 6: Translations, changeset, README

**Files:** `locale/defaultMessages.json` (via `pnpm run extract-messages`), `locale/fa.json` (add the new ids with Persian strings via a small node script that keeps the file's one-line format), `.changeset/persian-rtl.md` (one sentence about the Jalali calendar), `README.md` (Features: Persian dates now cover pickers; Known limits: drop "Date pickers use the Western calendar", add "Exported CSV/Excel files keep Gregorian dates" and "Time boxes use Latin digits"; same in the Persian section).

- [ ] **Step 1:** Run `pnpm run extract-messages`; add fa strings; `pnpm exec oxfmt` on changed md files.
- [ ] **Step 2:** Verify every new id in `defaultMessages.json` exists in `fa.json` (node one-liner).
- [ ] **Step 3: Commit** `docs: the Jalali calendar in the README and changeset`.

---

### Task 7: Real browser check

- [ ] In Persian, at 1280px and at 375px (`resize_window` mobile), open and use the field on: orders list filter (date and date range), a product with a date attribute (needs a DATE attribute on a product type; create one in the local Saleor if none), a voucher's start and end dates, a gift card's expiry, a channel's automatic checkout completion. For each: type a date, pick a date, keyboard through the calendar, save, reload, and see the same Jalali date; check the API value in the network request is the expected Gregorian date.
- [ ] Switch to English and confirm the native inputs are back.
- [ ] Screenshots for the user (desktop and phone), without the local admin's name in shot.

### Task 8: Full checks on GitHub (after the user's go-ahead)

- [ ] Merge `feat/jalali-calendar` into `ci/persian-checks`, push that branch only after the user agrees, and read the run (about 45 minutes).
