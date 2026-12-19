import { useCurrentDate } from "@dashboard/hooks/useCurrentDate";
import { Tooltip } from "@saleor/macaw-ui-next";
import moment from "moment-timezone";
import ReactMoment from "react-moment";

import { Locale, LocaleConsumer } from "../Locale/Locale";
import { TimezoneConsumer } from "../Timezone/Timezone";

interface DateTimeProps {
  date: string;
  plain?: boolean;
}

export const DateTime = ({ date, plain }: DateTimeProps) => {
  const currentDate = useCurrentDate();

  const getTitle = (value: string, locale?: string, tz?: string) => {
    // Moment prints Gregorian dates with Persian month names; Intl uses the Persian calendar.
    const parsed = new Date(value);

    // A date Intl cannot read falls through to moment, which prints "Invalid date".
    if (locale === Locale.FA && !Number.isNaN(parsed.getTime())) {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: tz,
      }).format(parsed);
    }

    let date: moment.Moment = locale ? moment(value).locale(locale) : moment(value);

    if (tz !== undefined) {
      date = date.tz(tz);
    }

    return date.format("lll");
  };

  return (
    <TimezoneConsumer>
      {tz => (
        <LocaleConsumer>
          {({ locale }) =>
            plain ? (
              getTitle(date, locale, tz)
            ) : (
              <Tooltip>
                <Tooltip.Trigger>
                  <div>
                    <ReactMoment from={currentDate} locale={locale} tz={tz}>
                      {date}
                    </ReactMoment>
                  </div>
                </Tooltip.Trigger>
                <Tooltip.Content side="bottom">
                  <Tooltip.Arrow />
                  {getTitle(date, locale, tz)}
                </Tooltip.Content>
              </Tooltip>
            )
          }
        </LocaleConsumer>
      )}
    </TimezoneConsumer>
  );
};
DateTime.displayName = "DateTime";
