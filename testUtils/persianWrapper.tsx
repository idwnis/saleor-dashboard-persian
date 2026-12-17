import { Locale, RawLocaleProvider } from "@dashboard/components/Locale/Locale";
import { TimezoneProvider } from "@dashboard/components/Timezone/Timezone";
import { type ReactNode } from "react";
import { IntlProvider } from "react-intl";

import { ApolloMockedProvider } from "./ApolloMockedProvider";
import { ThemeWrapper } from "./themeWrapper";

/** Like `wrapper.tsx`, with the dashboard in Persian and Tehran time. */
export const PersianWrapper = ({ children }: { children: ReactNode }): React.ReactNode => (
  <ApolloMockedProvider>
    <IntlProvider defaultLocale={Locale.EN} locale={Locale.FA}>
      <RawLocaleProvider value={{ locale: Locale.FA, setLocale: () => undefined }}>
        <TimezoneProvider value="Asia/Tehran">
          <ThemeWrapper>{children}</ThemeWrapper>
        </TimezoneProvider>
      </RawLocaleProvider>
    </IntlProvider>
  </ApolloMockedProvider>
);

/** The Jalali text boxes on the page (Macaw gives inputs role="input", not "textbox"). */
export const jalaliTextBoxes = (): HTMLInputElement[] =>
  Array.from(document.querySelectorAll<HTMLInputElement>('input[inputmode="numeric"]'));
