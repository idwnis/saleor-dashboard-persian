import { isTomanDisplay, TOMAN_LABEL } from "@dashboard/components/Money/toman";
import useLocale from "@dashboard/hooks/useLocale";
import { Box, type PropsWithBox, Text } from "@saleor/macaw-ui-next";
import { type ReactNode } from "react";

import { OrderSummaryListAmount } from "./OrderSummaryListAmount";

type Props = PropsWithBox<{
  children: ReactNode;
  amount: number;
  showSign?: boolean;
  showCurrency?: boolean;
  currency?: string;
  title?: string;
  amountTitle?: string;
  bold?: boolean;
}>;

export const OrderSummaryListItem = ({
  children,
  amount,
  showSign,
  currency,
  title,
  amountTitle,
  bold = false,
  ...props
}: Props): ReactNode => {
  const { locale } = useLocale();
  const fontWeight = bold ? "bold" : "regular";
  const amountText = (
    <OrderSummaryListAmount
      amount={amount}
      showSign={showSign}
      size={4}
      fontWeight={fontWeight}
      data-test-id={"amount"}
    />
  );

  return (
    <Box
      as="li"
      display="grid"
      // minmax(0, 1fr) — a plain 1fr track will not shrink below the method name.
      __gridTemplateColumns="minmax(0, 1fr) auto"
      alignItems="baseline"
      gap={2}
      __minWidth={0}
      title={title}
      {...props}
    >
      {/* Box, not Text: the shipping row nests a div, and Text's `as` cannot be a div.
          Match Text size 4 (font, line-height, letter-spacing) so rows stay aligned. */}
      <Box
        fontSize={4}
        lineHeight={4}
        letterSpacing={4}
        fontWeight={fontWeight}
        color="default1"
        margin={0}
        minWidth={0}
      >
        {children}
      </Box>
      <Box title={amountTitle}>
        {currency && isTomanDisplay(currency, locale) ? (
          <>
            {amountText}{" "}
            <Text fontWeight={fontWeight} color="default2" size={3}>
              {TOMAN_LABEL}
            </Text>
          </>
        ) : (
          <>
            <Text fontWeight={fontWeight} color="default2" size={3}>
              {currency}
            </Text>{" "}
            {amountText}
          </>
        )}
      </Box>
    </Box>
  );
};
