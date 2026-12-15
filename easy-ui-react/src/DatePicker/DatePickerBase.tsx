import React, { DOMAttributes, MutableRefObject, ReactNode } from "react";
import {
  AriaButtonProps,
  AriaDatePickerProps,
  AriaDialogProps,
  DateValue,
} from "react-aria";
import { DatePickerState, DateRangePickerState } from "react-stately";
import { GroupDOMAttributes } from "@react-types/shared";
import { FocusableElement } from "react-aria-components";
import { DatePickerTrigger } from "./DatePickerTrigger";
import { DatePickerOverlay } from "./DatePickerOverlay";
import { Label, NecessityIndicator } from "../InputField/Label";
import { logWarningForMissingAriaLabel } from "../InputField/utilities";
import { classNames, variationName } from "../utilities/css";
import styles from "./DatePicker.module.scss";

type TriggerProps = {
  datePickerRef: MutableRefObject<null>;
  buttonProps: AriaButtonProps;
  groupProps: GroupDOMAttributes;
  startFieldProps?: AriaDatePickerProps<DateValue>;
  endFieldProps?: AriaDatePickerProps<DateValue>;
  fieldProps?: AriaDatePickerProps<DateValue>;
  isDisabled?: boolean;
  size?: "sm" | "md" | "lg";
  isInvalid?: boolean;
  errorMessage?: ReactNode;
};

type OverlayProps = {
  dialogProps: AriaDialogProps;
};

export type DatePickerProps = {
  "aria-label"?: string;
  label?: string;
  isRequired?: boolean;
  necessityIndicator?: NecessityIndicator;
  triggerProps: TriggerProps;
  overlayProps: OverlayProps;
  labelProps: DOMAttributes<FocusableElement>;
  children: ReactNode;
  state: DatePickerState | DateRangePickerState;
};
export function DatePickerBase(props: DatePickerProps) {
  const {
    label,
    isRequired,
    necessityIndicator,
    "aria-label": ariaLabel,
    triggerProps,
    overlayProps,
    labelProps,
    children,
    state,
  } = props;
  const { size, isInvalid } = triggerProps;
  const triggerRef = React.useRef(null);

  logWarningForMissingAriaLabel(label, ariaLabel);

  const className = classNames(
    styles.DatePicker,
    size && styles[variationName("datePicker", size)],
  );
  return (
    <div className={className}>
      {label && (
        <Label
          fieldSize={size}
          hasError={isInvalid}
          isRequired={isRequired}
          necessityIndicator={necessityIndicator}
          {...labelProps}
        >
          {label}
        </Label>
      )}
      <DatePickerTrigger
        {...triggerProps}
        triggerRef={triggerRef}
        state={state}
      />
      <DatePickerOverlay
        {...overlayProps}
        size={size}
        triggerRef={triggerRef}
        state={state}
      >
        {children}
      </DatePickerOverlay>
    </div>
  );
}
