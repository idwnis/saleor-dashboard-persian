import phone from "@dashboard/components/Layouts/phone.module.css";
import { Box, type PropsWithBox } from "@saleor/macaw-ui-next";
import clsx from "clsx";

export const Header = ({ children, className, ...rest }: PropsWithBox<{}>) => (
  <Box
    paddingX={6}
    paddingTop={6}
    className={clsx(phone.wrap, className)}
    display="flex"
    flexDirection="row"
    alignItems="center"
    justifyContent="space-between"
    {...rest}
  >
    {children}
  </Box>
);
