import { Locale } from "@dashboard/components/Locale/Locale";
import useLocale from "@dashboard/hooks/useLocale";
import { Input, type InputProps } from "@saleor/macaw-ui-next";

import { type DateInputEvent } from "./dateInputEvent";
import { JalaliDateInput } from "./JalaliDateInput";
import { JalaliDateTimeInput } from "./JalaliDateTimeInput";

export type { DateInputEvent } from "./dateInputEvent";

export type DateInputProps = Omit<
  InputProps,
  "type" | "value" | "onChange" | "onBlur" | "min" | "max"
> & {
  type: "date" | "datetime-local";
  /** Gregorian `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` for `datetime-local`. */
  value: string;
  min?: string;
  max?: string;
  onChange: (event: DateInputEvent) => void;
  onBlur?: (event: DateInputEvent) => void;
  "data-test-id"?: string;
};

/**
 * A date (or date and time) field. In Persian it uses the Jalali calendar; in every other language
 * it is the browser's own input, exactly as before. Either way it reports the Gregorian value the
 * browser's input would.
 */
export const DateInput = (props: DateInputProps): React.ReactNode => {
  const { locale } = useLocale();

  if (locale !== Locale.FA) {
    return <Input {...props} />;
  }

  const {
    type,
    value,
    onChange,
    onBlur,
    name,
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
    ...inputProps
  } = props;
  const Field = type === "datetime-local" ? JalaliDateTimeInput : JalaliDateInput;

  return (
    <Field
      value={value ?? ""}
      onChange={onChange}
      onBlur={onBlur}
      name={name}
      id={id}
      label={label}
      error={error}
      helperText={helperText}
      disabled={disabled}
      required={required}
      size={size}
      width={width}
      min={min}
      max={max}
      data-test-id={dataTestId}
      inputProps={inputProps}
    />
  );
};
