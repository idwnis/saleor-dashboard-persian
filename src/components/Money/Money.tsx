import useLocale from "@dashboard/hooks/useLocale";
import { type IMoney } from "@dashboard/utils/intl";

import { formatMoneyAmount } from ".";
import styles from "./Money.module.css";
import { isTomanDisplay, TOMAN_LABEL } from "./toman";

interface MoneyProps {
  money: IMoney | null;
}

const Money = (props: MoneyProps): JSX.Element | null => {
  const { money, ...rest } = props;
  const { locale } = useLocale();

  if (!money) {
    return null;
  }

  // Persian puts the unit after the number: «۱۲۳٬۰۰۰ تومان».
  if (isTomanDisplay(money.currency, locale)) {
    return (
      <span data-test-id="money-value" className={styles.root} {...rest}>
        {formatMoneyAmount(money, locale)}
        <span className={styles.currencyAfter}>{TOMAN_LABEL}</span>
      </span>
    );
  }

  return (
    <span data-test-id="money-value" className={styles.root} {...rest}>
      <span className={styles.currency}>{money.currency}</span>
      {formatMoneyAmount(money, locale)}
    </span>
  );
};

Money.displayName = "Money";
export default Money;
