import { Input } from "@saleor/macaw-ui-next";
import { useState } from "react";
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
  const [time, setTime] = useState(() => timeOf(value));
  const date = value.slice(0, 10);
  const shownTime = timeOf(value) || time;

  const report = (nextDate: string, nextTime: string, badInput: boolean): void => {
    onChange(
      createDateInputEvent({
        name,
        value: nextDate ? `${nextDate}T${nextTime || MIDNIGHT}` : "",
        validity: { badInput },
      }),
    );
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
