import { iconSize, iconStrokeWidth } from "@dashboard/components/icons";
import { Button } from "@saleor/macaw-ui-next";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from "react-intl";

import {
  addJalaliDays,
  addJalaliMonths,
  compareJalali,
  formatJalaliLong,
  type JalaliDate,
  jalaliMonthLength,
  jalaliMonthName,
  jalaliWeekdayIndex,
  toPersianDigits,
} from "./jalali";
import styles from "./JalaliCalendar.module.css";
import { jalaliDateMessages } from "./messages";

interface JalaliCalendarProps {
  value: JalaliDate | null;
  today: JalaliDate;
  min?: JalaliDate;
  max?: JalaliDate;
  onSelect: (date: JalaliDate) => void;
  /** The clear button shows only when this is given. */
  onClear?: () => void;
  /** Escape. */
  onClose: () => void;
}

const YEARS_BEFORE_TODAY = 100;
const YEARS_AFTER_TODAY = 20;

// Saturday first; Intl's Persian names for the week, from a known Saturday (1 Farvardin 1405).
const weekdayNames = Array.from({ length: 7 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 2, 21 + index));

  return {
    narrow: new Intl.DateTimeFormat("fa", { weekday: "narrow", timeZone: "UTC" }).format(date),
    long: new Intl.DateTimeFormat("fa", { weekday: "long", timeZone: "UTC" }).format(date),
  };
});

const FRIDAY = 6;

const isSameDay = (a: JalaliDate | null | undefined, b: JalaliDate): boolean =>
  !!a && compareJalali(a, b) === 0;

const clamp = (date: JalaliDate, min?: JalaliDate, max?: JalaliDate): JalaliDate => {
  if (min && compareJalali(date, min) < 0) {
    return min;
  }

  if (max && compareJalali(date, max) > 0) {
    return max;
  }

  return date;
};

const weeksOf = (year: number, month: number): Array<Array<JalaliDate | null>> => {
  const leading = jalaliWeekdayIndex({ year, month, day: 1 });
  const days: Array<JalaliDate | null> = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: jalaliMonthLength(year, month) }, (_, index) => ({
      year,
      month,
      day: index + 1,
    })),
  ];

  while (days.length % 7 !== 0) {
    days.push(null);
  }

  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
};

export const JalaliCalendar = ({
  value,
  today,
  min,
  max,
  onSelect,
  onClear,
  onClose,
}: JalaliCalendarProps): React.ReactNode => {
  const intl = useIntl();
  const [focused, setFocused] = useState<JalaliDate>(() => clamp(value ?? today, min, max));
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());
  const view = { year: focused.year, month: focused.month };
  const weeks = useMemo(() => weeksOf(view.year, view.month), [view.year, view.month]);
  const keyOf = (date: JalaliDate): string => `${date.year}-${date.month}-${date.day}`;
  const isOutside = (date: JalaliDate): boolean =>
    (!!min && compareJalali(date, min) < 0) || (!!max && compareJalali(date, max) > 0);

  const firstYear = Math.max(min?.year ?? -Infinity, today.year - YEARS_BEFORE_TODAY);
  const lastYear = Math.min(max?.year ?? Infinity, today.year + YEARS_AFTER_TODAY);
  const years = Array.from(
    { length: Math.max(lastYear, view.year) - Math.min(firstYear, view.year) + 1 },
    (_, index) => Math.min(firstYear, view.year) + index,
  );

  const [shouldFocusDay, setShouldFocusDay] = useState(true);

  useEffect(
    function focusDayAfterMove() {
      if (shouldFocusDay) {
        dayRefs.current.get(keyOf(focused))?.focus();
      }
    },
    [focused, shouldFocusDay],
  );

  const moveTo = (date: JalaliDate, focusDay: boolean): void => {
    setShouldFocusDay(focusDay);
    setFocused(clamp(date, min, max));
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLTableElement>): void => {
    const weekday = jalaliWeekdayIndex(focused);
    // Right to left: the next day is on the left.
    const moves: Record<string, () => JalaliDate> = {
      ArrowLeft: () => addJalaliDays(focused, 1),
      ArrowRight: () => addJalaliDays(focused, -1),
      ArrowDown: () => addJalaliDays(focused, 7),
      ArrowUp: () => addJalaliDays(focused, -7),
      PageDown: () => addJalaliMonths(focused, 1),
      PageUp: () => addJalaliMonths(focused, -1),
      Home: () => addJalaliDays(focused, -weekday),
      End: () => addJalaliDays(focused, 6 - weekday),
    };
    const move = moves[event.key];

    if (move) {
      event.preventDefault();
      moveTo(move(), true);
    }
  };

  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
  };

  const title = toPersianDigits(`${jalaliMonthName(view.month)} ${view.year}`);

  return (
    <div className={styles.root} dir="rtl" onKeyDown={handleRootKeyDown}>
      <div className={styles.header}>
        <Button
          type="button"
          variant="tertiary"
          size="small"
          aria-label={intl.formatMessage(jalaliDateMessages.previousMonth)}
          title={intl.formatMessage(jalaliDateMessages.previousMonth)}
          onClick={() => moveTo(addJalaliMonths(focused, -1), false)}
          icon={<ChevronLeft size={iconSize.small} strokeWidth={iconStrokeWidth} />}
        />
        <h2 className={styles.title} aria-live="polite">
          {title}
        </h2>
        <select
          className={styles.year}
          aria-label={intl.formatMessage(jalaliDateMessages.year)}
          value={view.year}
          onChange={event => {
            const year = Number(event.target.value);

            // 30 Esfand is not in every year.
            moveTo(
              {
                ...focused,
                year,
                day: Math.min(focused.day, jalaliMonthLength(year, focused.month)),
              },
              false,
            );
          }}
        >
          {years.map(year => (
            <option key={year} value={year}>
              {toPersianDigits(String(year))}
            </option>
          ))}
        </select>
        <Button
          type="button"
          variant="tertiary"
          size="small"
          aria-label={intl.formatMessage(jalaliDateMessages.nextMonth)}
          title={intl.formatMessage(jalaliDateMessages.nextMonth)}
          onClick={() => moveTo(addJalaliMonths(focused, 1), false)}
          icon={<ChevronRight size={iconSize.small} strokeWidth={iconStrokeWidth} />}
        />
      </div>
      <table role="grid" aria-label={title} className={styles.grid} onKeyDown={handleGridKeyDown}>
        <thead>
          <tr>
            {weekdayNames.map(({ narrow, long }, index) => (
              <th
                key={long}
                role="columnheader"
                scope="col"
                abbr={long}
                className={clsx(styles.weekday, index === FRIDAY && styles.friday)}
              >
                {narrow}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={`week-${weekIndex}`}>
              {week.map((date, index) => {
                if (!date) {
                  return <td key={`empty-${index}`} role="gridcell" />;
                }

                const selected = isSameDay(value, date);
                const isToday = isSameDay(today, date);

                return (
                  <td key={date.day} role="gridcell" aria-selected={selected}>
                    <button
                      type="button"
                      ref={element => {
                        if (element) {
                          dayRefs.current.set(keyOf(date), element);
                        } else {
                          dayRefs.current.delete(keyOf(date));
                        }
                      }}
                      className={clsx(
                        styles.day,
                        index === FRIDAY && styles.friday,
                        isToday && styles.today,
                        selected && styles.selected,
                      )}
                      tabIndex={isSameDay(focused, date) ? 0 : -1}
                      aria-label={formatJalaliLong(date)}
                      aria-current={isToday ? "date" : undefined}
                      disabled={isOutside(date)}
                      onClick={() => onSelect(date)}
                      onFocus={() => {
                        if (!isSameDay(focused, date)) {
                          moveTo(date, true);
                        }
                      }}
                    >
                      {toPersianDigits(String(date.day))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.footer}>
        <Button
          type="button"
          variant="secondary"
          size="small"
          disabled={isOutside(today)}
          onClick={() => onSelect(today)}
        >
          {intl.formatMessage(jalaliDateMessages.today)}
        </Button>
        {onClear ? (
          <Button type="button" variant="tertiary" size="small" onClick={onClear}>
            {intl.formatMessage(jalaliDateMessages.clear)}
          </Button>
        ) : null}
      </div>
    </div>
  );
};
