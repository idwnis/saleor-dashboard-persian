import { formatTomanAmount, isTomanDisplay } from "@dashboard/components/Money/toman";
import useLocale from "@dashboard/hooks/useLocale";
import { Text, type TextProps } from "@saleor/macaw-ui-next";
import { type CSSProperties } from "react";
import { useIntl } from "react-intl";

import { useOrderSummaryCurrency } from "./OrderSummaryCurrency";

type Props = Omit<TextProps, "children"> & {
  amount: number;
  showSign?: boolean;
};

const tabularNumsStyle: CSSProperties = {
  fontVariantNumeric: "tabular-nums",
};

export const OrderSummaryListAmount = ({ amount, showSign = false, ...props }: Props) => {
  const intl = useIntl();
  const currency = useOrderSummaryCurrency();
  const { locale } = useLocale();
  const signDisplay = showSign ? "exceptZero" : "auto";

  return (
    <Text fontWeight="regular" style={tabularNumsStyle} {...props}>
      {isTomanDisplay(currency, locale)
        ? formatTomanAmount(amount, { signDisplay })
        : intl.formatNumber(amount, {
            minimumFractionDigits: 2,
            signDisplay,
          })}
    </Text>
  );
};
