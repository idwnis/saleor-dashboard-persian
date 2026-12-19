import { createContext, useContext } from "react";

/**
 * The currency of the order whose summary rows are being shown. Rows only receive a
 * number; the currency decides how it is shown (IRR in Persian is shown in toman).
 */
export const OrderSummaryCurrencyContext = createContext<string | undefined>(undefined);

export const useOrderSummaryCurrency = (): string | undefined =>
  useContext(OrderSummaryCurrencyContext);
