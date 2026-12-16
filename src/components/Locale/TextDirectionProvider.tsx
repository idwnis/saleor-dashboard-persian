import { jssPreset, StylesProvider, type Theme, ThemeProvider } from "@material-ui/core/styles";
import { create } from "jss";
import rtl from "jss-rtl";
import { type ReactNode, useEffect } from "react";

import { getTextDirection } from "./textDirection";
import { TextDirectionContext } from "./textDirectionContext";

// Legacy Material-UI styles (makeStyles) are written with left/right. In right-to-left languages
// this JSS instance mirrors them. CSS Modules and Macaw classes are mirrored at build time by
// postcss-rtlcss (see vite.config.js).
const rtlJss = create({ plugins: [...jssPreset().plugins, rtl()] });
// Own cache so sheets built left-to-right are not reused after switching to a right-to-left language.
const rtlSheetsManager = new Map();
// Material-UI tells the JSS plugin not to mirror a sheet unless the theme itself is right-to-left.
const toRtlTheme = (theme: Theme): Theme => ({ ...theme, direction: "rtl" });

interface TextDirectionProviderProps {
  locale: string;
  children: ReactNode;
}

/** Sets `<html lang dir>` from the dashboard language and mirrors legacy styles for RTL. */
export const TextDirectionProvider = ({ locale, children }: TextDirectionProviderProps) => {
  const direction = getTextDirection(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
  }, [locale, direction]);

  if (direction === "rtl") {
    return (
      <StylesProvider jss={rtlJss} sheetsManager={rtlSheetsManager}>
        <ThemeProvider theme={toRtlTheme}>
          <TextDirectionContext.Provider value={direction}>
            {children}
          </TextDirectionContext.Provider>
        </ThemeProvider>
      </StylesProvider>
    );
  }

  return (
    <TextDirectionContext.Provider value={direction}>{children}</TextDirectionContext.Provider>
  );
};
