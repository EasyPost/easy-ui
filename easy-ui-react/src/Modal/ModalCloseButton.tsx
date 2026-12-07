import CloseIcon from "@easypost/easy-ui-icons/Close";
import React from "react";
import { IconButton } from "../IconButton";
import { useModalTriggerContext } from "./context";

export function ModalCloseButton() {
  const modalTriggerContext = useModalTriggerContext();

  if (!modalTriggerContext.isDismissable) {
    return null;
  }

  return (
    <IconButton
      icon={CloseIcon}
      accessibilityLabel="Close modal"
      size="xs"
      variant="ghost"
      color="support"
      onPress={modalTriggerContext.state.close}
    />
  );
}
