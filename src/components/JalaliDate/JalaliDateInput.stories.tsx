import { Locale, RawLocaleProvider } from "@dashboard/components/Locale/Locale";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { DateInput, type DateInputProps } from "./DateInput";

const ControlledDateInput = (props: DateInputProps & { locale: Locale }): React.ReactNode => {
  const { locale, value: initialValue, ...rest } = props;
  const [value, setValue] = useState(initialValue);

  return (
    <RawLocaleProvider value={{ locale, setLocale: () => undefined }}>
      <div dir={locale === Locale.FA ? "rtl" : "ltr"} style={{ maxWidth: 320 }}>
        <DateInput {...rest} value={value} onChange={event => setValue(event.target.value)} />
        <p>{value}</p>
      </div>
    </RawLocaleProvider>
  );
};

const meta: Meta<typeof ControlledDateInput> = {
  title: "JalaliDate / DateInput",
  component: ControlledDateInput,
  args: {
    type: "date",
    label: "تاریخ شروع",
    locale: Locale.FA,
    value: "",
    onChange: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof ControlledDateInput>;

export const PersianEmpty: Story = {};

export const PersianFilled: Story = { args: { value: "2026-12-17" } };

export const PersianDateTime: Story = {
  args: { type: "datetime-local", value: "2026-12-17T09:30" },
};

export const PersianWithError: Story = {
  args: { value: "2026-12-17", error: true, helperText: "تاریخ پایان باید بعد از تاریخ شروع باشد" },
};

export const English: Story = {
  args: { locale: Locale.EN, label: "Start date", value: "2026-12-17" },
};
