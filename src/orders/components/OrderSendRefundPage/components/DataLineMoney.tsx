import { formatMoneyAmount } from "@dashboard/components/Money";
import { isTomanDisplay, TOMAN_LABEL } from "@dashboard/components/Money/toman";
import useLocale from "@dashboard/hooks/useLocale";
import { type IMoney } from "@dashboard/utils/intl";

import { useDataLineMoneyStyles } from "../styles";

interface DataLineMoneyProps {
  money: IMoney;
}

export const DataLineMoney = ({ money }: DataLineMoneyProps) => {
  const { locale } = useLocale();
  const classes = useDataLineMoneyStyles();

  if (!money) {
    return null;
  }

  const amount = formatMoneyAmount(money, locale);

  if (isTomanDisplay(money.currency, locale)) {
    return (
      <span>
        <span className={classes.amount}>{amount}</span>
        &nbsp;
        <span>{TOMAN_LABEL}</span>
      </span>
    );
  }

  return (
    <span>
      <span>{money.currency}</span>
      &nbsp;
      <span className={classes.amount}>{amount}</span>
    </span>
  );
};
