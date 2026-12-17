import { Locale } from "@dashboard/components/Locale/Locale";
import useLocale from "@dashboard/hooks/useLocale";
import { RangeInput, type RangeInputProps } from "@saleor/macaw-ui-next";

import { JalaliDateInput } from "./JalaliDateInput";
import { JalaliDateTimeInput } from "./JalaliDateTimeInput";

export type DateRangeInputProps = Omit<RangeInputProps, "type"> & {
  type: "date" | "datetime-local";
  "data-test-id"?: string;
};

/**
 * A from/to pair of date fields. In Persian both use the Jalali calendar; in every other language
 * it is Macaw's range input, exactly as before.
 */
export const DateRangeInput = (props: DateRangeInputProps): React.ReactNode => {
  const { locale } = useLocale();

  if (locale !== Locale.FA) {
    return <RangeInput {...props} />;
  }

  const {
    type,
    value = ["", ""],
    onChange,
    children,
    error,
    helperText,
    disabled,
    size,
    width,
    "data-test-id": dataTestId,
  } = props;
  // An end may be missing, as when a URL names only one bound.
  const [from = "", to = ""] = value;
  const Field = type === "datetime-local" ? JalaliDateTimeInput : JalaliDateInput;
  const shared = { error, helperText, disabled, size, width, "data-test-id": dataTestId };

  return (
    <>
      <Field {...shared} value={from} onChange={event => onChange?.([event.target.value, to])} />
      {children}
      <Field {...shared} value={to} onChange={event => onChange?.([from, event.target.value])} />
    </>
  );
};
