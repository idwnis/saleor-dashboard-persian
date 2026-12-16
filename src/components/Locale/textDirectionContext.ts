import { createContext, useContext } from "react";

import { type TextDirection } from "./textDirection";

export const TextDirectionContext = createContext<TextDirection>("ltr");

/** The page's text direction, for components that have to lay themselves out by hand. */
export const useTextDirection = (): TextDirection => useContext(TextDirectionContext);
