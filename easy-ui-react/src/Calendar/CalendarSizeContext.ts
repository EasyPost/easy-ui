import { createContext, useContext } from "react";

/**
 * How big a calendar's days and header are. `"sm"` pairs with small fields
 * and buttons; `"md"` with medium and large ones.
 */
export type CalendarSize = "sm" | "md";

export const CalendarSizeContext = createContext<CalendarSize>("md");

export function useCalendarSize() {
  return useContext(CalendarSizeContext);
}
