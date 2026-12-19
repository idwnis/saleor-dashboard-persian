import { Input } from "@saleor/macaw-ui-next";
import { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";

import { createDateInputEvent } from "./dateInputEvent";
import { JalaliDateInput, type JalaliDateInputProps } from "./JalaliDateInput";
import styles from "./JalaliDateInput.module.css";
import { jalaliDateMessages } from "./messages";

const MIDNIGHT = "00:00";

const timeOf = (value: string): string => value.slice(11, 16);

/**
 * A Jalali date beside the browser's time box, reporting `YYYY-MM-DDTHH:mm` like a native
 * `datetime-local` input (midnight until a time is given, empty while the date is empty).
 */
export const JalaliDateTimeInput = (props: JalaliDateInputProps): React.ReactNode => {
  const { value, onChange, onBlur, name = "", disabled, error, size } = props;
  const intl = useIntl();
  // The time box shows what was typed in it, which may be empty (midnight is sent then).
  const [time, setTime] = useState(() => timeOf(value));
  const reported = useRef(value);
  const date = value.slice(0, 10);
  const shownTime = time;

  useEffect(
    function followValueFromOutside() {
      if (value !== reported.current) {
        reported.current = value;
        setTime(timeOf(value));
      }
    },
    [value],
  );

  const report = (nextDate: string, nextTime: string, badInput: boolean): void => {
    const next = nextDate ? `${nextDate}T${nextTime || MIDNIGHT}` : "";

    reported.current = next;
    onChange(createDateInputEvent({ name, value: next, validity: { badInput } }));
  };

  return (
    <div className={styles.dateTime}>
      <JalaliDateInput
        {...props}
        value={date}
        onChange={event => report(event.target.value, shownTime, event.target.validity.badInput)}
        onBlur={event =>
          onBlur?.(
            createDateInputEvent({
              ...event.target,
              value: event.target.value ? `${event.target.value}T${shownTime || MIDNIGHT}` : "",
            }),
          )
        }
      />
      <Input
        type="time"
        size={size}
        width="100%"
        name={name ? `${name}:time` : undefined}
        aria-label={intl.formatMessage(jalaliDateMessages.time)}
        disabled={disabled}
        error={error}
        value={shownTime}
        onChange={event => {
          setTime(event.target.value);

          if (date) {
            report(date, event.target.value, false);
          }
        }}
      />
    </div>
  );
};
