import { iconSize, iconStrokeWidth } from "@dashboard/components/icons";
import { Button, Input, type InputProps, Popover } from "@saleor/macaw-ui-next";
import { CalendarDays } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";

import { createDateInputEvent, type DateInputEvent } from "./dateInputEvent";
import {
  formatJalaliText,
  gregorianToJalali,
  type JalaliDate,
  jalaliToGregorian,
  parseJalaliText,
  todayJalali,
} from "./jalali";
import { JalaliCalendar } from "./JalaliCalendar";
import styles from "./JalaliDateInput.module.css";
import { jalaliDateMessages } from "./messages";

export interface JalaliDateInputProps {
  /** Gregorian `YYYY-MM-DD`; only the first ten characters are read. */
  value: string;
  onChange: (event: DateInputEvent) => void;
  onBlur?: (event: DateInputEvent) => void;
  name?: string;
  id?: string;
  label?: InputProps["label"];
  error?: boolean;
  helperText?: InputProps["helperText"];
  disabled?: boolean;
  required?: boolean;
  size?: InputProps["size"];
  width?: InputProps["width"];
  /** Gregorian `YYYY-MM-DD` (a time after it is ignored). */
  min?: string;
  max?: string;
  "data-test-id"?: string;
  /** Other props of the page's field, such as layout, passed to the text box. */
  inputProps?: Omit<
    InputProps,
    "type" | "value" | "onChange" | "onBlur" | "onFocus" | "min" | "max" | "endAdornment"
  >;
}

interface Reported {
  value: string;
  badInput: boolean;
}

const textOf = (value: string): string => {
  const date = gregorianToJalali(value);

  return date ? formatJalaliText(date) : "";
};

const readText = (text: string): Reported => {
  if (text.trim() === "") {
    return { value: "", badInput: false };
  }

  const date = parseJalaliText(text);
  const value = date ? jalaliToGregorian(date) : null;

  return value ? { value, badInput: false } : { value: "", badInput: true };
};

const limitOf = (value: string | undefined): JalaliDate | undefined =>
  (value && gregorianToJalali(value)) || undefined;

export const JalaliDateInput = ({
  value,
  onChange,
  onBlur,
  name = "",
  id,
  label,
  error,
  helperText,
  disabled,
  required,
  size,
  width,
  min,
  max,
  "data-test-id": dataTestId,
  inputProps,
}: JalaliDateInputProps): React.ReactNode => {
  const intl = useIntl();
  const [text, setText] = useState(() => textOf(value));
  const [open, setOpen] = useState(false);
  const calendarButtonRef = useRef<HTMLButtonElement>(null);
  const [focused, setFocused] = useState(false);
  const reported = useRef<Reported>({ value: value.slice(0, 10), badInput: false });

  useEffect(
    function followValueFromOutside() {
      if (value.slice(0, 10) !== reported.current.value) {
        reported.current = { value: value.slice(0, 10), badInput: false };
        setText(textOf(value));
      }
    },
    [value],
  );

  const targetOf = (next: Reported): DateInputEvent =>
    createDateInputEvent({ name, value: next.value, validity: { badInput: next.badInput } });

  // Like the browser's date input, a change is sent only when the value changes; whether the
  // text is half typed still reaches the page when the field is left.
  const report = (next: Reported): void => {
    const changed = next.value !== reported.current.value;

    reported.current = next;

    if (changed) {
      onChange(targetOf(next));
    }
  };

  const changeText = (nextText: string): void => {
    setText(nextText);
    report(readText(nextText));
  };

  // Closing from inside the calendar returns focus to the button that opened it.
  const closeCalendar = (): void => {
    setOpen(false);
    calendarButtonRef.current?.focus();
  };

  const pick = (date: JalaliDate): void => {
    if (jalaliToGregorian(date)) {
      changeText(formatJalaliText(date));
    }

    closeCalendar();
  };

  const current = readText(text);
  // Macaw's Popover.Content does not declare aria-label, but passes it on to the dialog.
  const dialogName: Pick<React.HTMLAttributes<HTMLDivElement>, "aria-label"> = {
    "aria-label": intl.formatMessage(jalaliDateMessages.calendar),
  };
  const showDateError = current.badInput && !focused && !open;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Popover.Anchor>
        <div className={styles.anchor}>
          <Input
            {...inputProps}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            dir="rtl"
            name={name}
            id={id}
            data-test-id={dataTestId}
            label={label}
            size={size}
            width={width ?? "100%"}
            disabled={disabled}
            required={required}
            value={text}
            error={error || showDateError}
            helperText={
              helperText ??
              (showDateError ? intl.formatMessage(jalaliDateMessages.invalidDate) : undefined)
            }
            onChange={event => changeText(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);

              // A whole date typed as 1405-9-20 reads back as ۱۴۰۵/۰۹/۲۰.
              const typed = parseJalaliText(text);

              if (typed) {
                setText(formatJalaliText(typed));
              }

              onBlur?.(targetOf(reported.current));
            }}
            endAdornment={
              <Button
                ref={calendarButtonRef}
                type="button"
                variant="tertiary"
                size="small"
                disabled={disabled}
                aria-label={intl.formatMessage(jalaliDateMessages.openCalendar)}
                title={intl.formatMessage(jalaliDateMessages.openCalendar)}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(current => !current)}
                icon={<CalendarDays size={iconSize.small} strokeWidth={iconStrokeWidth} />}
              />
            }
          />
        </div>
      </Popover.Anchor>
      <Popover.Content
        {...dialogName}
        align="start"
        sideOffset={4}
        // The calendar focuses its own day; on close, Radix returns focus to the calendar button.
        onOpenAutoFocus={event => event.preventDefault()}
      >
        <div className={styles.content}>
          <JalaliCalendar
            value={gregorianToJalali(current.value)}
            today={todayJalali()}
            min={limitOf(min)}
            max={limitOf(max)}
            onSelect={pick}
            onClear={
              required
                ? undefined
                : () => {
                    changeText("");
                    closeCalendar();
                  }
            }
            onClose={closeCalendar}
          />
        </div>
      </Popover.Content>
    </Popover>
  );
};
