import { formatTomanAmount, isTomanDisplay, TOMAN_LABEL } from "@dashboard/components/Money/toman";
import { type FormChange } from "@dashboard/hooks/useForm";
import useLocale from "@dashboard/hooks/useLocale";
import { type IMoney } from "@dashboard/utils/intl";
import { Checkbox, Text } from "@saleor/macaw-ui-next";
import { type CheckedState } from "@saleor/macaw-ui-next/dist/components/Checkbox/Checkbox";
import { useCallback } from "react";
import { FormattedMessage } from "react-intl";

import { submitCardMessages } from "./messages";

interface RefundShipmentCheckboxProps {
  refundShipmentCosts: boolean;
  canRefundShipping: boolean;
  autoGrantRefund: boolean;
  shipmentCost: IMoney | undefined;
  onChange: FormChange;
}

const RefundShipmentCheckbox = ({
  refundShipmentCosts,
  canRefundShipping,
  autoGrantRefund,
  shipmentCost,
  onChange,
}: RefundShipmentCheckboxProps) => {
  const { locale } = useLocale();
  const handleRefundShipmentCosts = useCallback(
    (checked: CheckedState) => {
      onChange({
        target: {
          name: "refundShipmentCosts",
          value: checked,
        },
      });
    },
    [onChange],
  );
  const isDisabled = !canRefundShipping || !autoGrantRefund;

  return (
    <Checkbox
      data-test-id="refund-shipment-costs-checkbox"
      marginTop={4}
      checked={refundShipmentCosts}
      name={"refundShipmentCosts"}
      onCheckedChange={handleRefundShipmentCosts}
      disabled={isDisabled}
    >
      <Text color={isDisabled ? "defaultDisabled" : undefined}>
        <FormattedMessage
          {...submitCardMessages.refundShipment}
          values={
            shipmentCost && isTomanDisplay(shipmentCost.currency, locale)
              ? { currency: TOMAN_LABEL, amount: formatTomanAmount(shipmentCost.amount) }
              : {
                  currency: shipmentCost?.currency,
                  amount: shipmentCost?.amount,
                }
          }
        />
      </Text>
    </Checkbox>
  );
};

export default RefundShipmentCheckbox;
