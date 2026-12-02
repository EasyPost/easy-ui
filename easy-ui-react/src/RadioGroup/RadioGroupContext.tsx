import React, { useContext } from "react";
import { RadioGroupState } from "react-stately";

export const RadioGroupContext = React.createContext<RadioGroupState | null>(
  null,
);

export type RadioGroupSize = "md" | "lg";

/**
 * Size of the radio buttons in the group. Kept apart from the group state so
 * `useRadioGroupContext()` keeps returning react-stately's state unchanged.
 */
export const RadioGroupSizeContext = React.createContext<RadioGroupSize>("md");

/**
 * Access the radio group state.
 */
export const useRadioGroupContext = () => {
  const radioGroupContext = useContext(RadioGroupContext);
  if (!radioGroupContext) {
    throw new Error("Must be within a RadioGroup");
  }
  return radioGroupContext;
};
