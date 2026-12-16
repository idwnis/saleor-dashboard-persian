import phone from "@dashboard/components/Layouts/phone.module.css";
import { Box, type PropsWithBox } from "@saleor/macaw-ui-next";
import clsx from "clsx";

export const Toolbar = ({ children, className, ...rest }: PropsWithBox<{}>) => (
  <Box display="flex" flexDirection="row" gap={2} className={clsx(phone.wrap, className)} {...rest}>
    {children}
  </Box>
);
