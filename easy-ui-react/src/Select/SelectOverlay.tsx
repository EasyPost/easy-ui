import { useEnterAnimation, useExitAnimation } from "@react-aria/utils";
import React from "react";
import {
  DismissButton,
  Overlay,
  mergeProps,
  useListBox,
  usePopover,
} from "react-aria";
import { useInternalSelectContext } from "./SelectContext";
import { SelectOptionContent } from "./SelectOption";
import styles from "./Select.module.scss";
import {
  getUnmergedPopoverStyles,
  getPopupTransitionAttributes,
  DEFAULT_PLACEMENT,
  DEFAULT_WIDTH,
  getMenuPopoverMaxHeight,
  useMenuDensity,
  getOverlayOffset,
  OVERLAY_PADDING_FROM_CONTAINER,
  DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
  useOpenCount,
} from "../Menu/utilities";
import { useScrollbar } from "../utilities/useScrollbar";
import { SelectSectionContent } from "./SelectSection";

export function SelectOverlay() {
  const { selectState, triggerWidth } = useInternalSelectContext();
  const popoverRef = React.useRef<HTMLDivElement>(null);
  // Keeps the listbox mounted while its closing animation plays.
  const isExiting = useExitAnimation(popoverRef, selectState.isOpen);
  const openCount = useOpenCount(selectState.isOpen);

  if ((!selectState.isOpen && !isExiting) || triggerWidth === null) {
    return null;
  }
  return (
    <SelectOverlayContent
      key={openCount}
      popoverRef={popoverRef}
      isExiting={isExiting}
    />
  );
}

function SelectOverlayContent({
  popoverRef,
  isExiting,
}: {
  popoverRef: React.RefObject<HTMLDivElement | null>;
  isExiting: boolean;
}) {
  const { selectState, triggerRef, listBoxPropsFromSelect, triggerWidth } =
    useInternalSelectContext();

  const density = useMenuDensity();
  const listBoxRef = React.useRef(null);

  const { popoverProps, underlayProps, placement } = usePopover(
    {
      containerPadding: OVERLAY_PADDING_FROM_CONTAINER,
      maxHeight: getMenuPopoverMaxHeight({
        maxItemsUntilScroll: DEFAULT_MAX_ITEMS_UNTIL_SCROLL,
        density,
      }),
      offset: getOverlayOffset(density),
      placement: DEFAULT_PLACEMENT,
      popoverRef,
      scrollRef: listBoxRef,
      triggerRef,
    },
    selectState,
  );
  // Holds the listbox hidden until it's positioned, then plays its opening.
  const isEntering = useEnterAnimation(popoverRef, !!placement);

  const { listBoxProps } = useListBox(
    listBoxPropsFromSelect,
    selectState,
    listBoxRef,
  );

  useScrollbar(listBoxRef, "ezui-os-theme-overlay");

  const style = {
    ...popoverProps.style,
    ...getUnmergedPopoverStyles(DEFAULT_WIDTH, triggerWidth, density),
  } as React.CSSProperties;

  return (
    <Overlay isExiting={isExiting}>
      {/* Gone while closing, so the page takes clicks again right away. */}
      {!isExiting && <div {...underlayProps} className={styles.underlay} />}
      <div
        {...mergeProps(popoverProps, { style })}
        ref={popoverRef}
        className={styles.listboxRoot}
        {...getPopupTransitionAttributes({ placement, isEntering, isExiting })}
      >
        <DismissButton onDismiss={selectState.close} />
        <div
          {...listBoxProps}
          ref={listBoxRef}
          className={styles.listbox}
          data-width={DEFAULT_WIDTH}
          data-max-items-until-scroll={DEFAULT_MAX_ITEMS_UNTIL_SCROLL}
          data-overlayscrollbars-initialize
        >
          <ul className={styles.listboxList}>
            {[...selectState.collection].map((item) => {
              return item.type === "section" ? (
                <SelectSectionContent
                  key={item.key}
                  section={item}
                  state={selectState}
                />
              ) : (
                <SelectOptionContent
                  key={item.key}
                  item={item}
                  state={selectState}
                />
              );
            })}
          </ul>
        </div>
        <DismissButton onDismiss={selectState.close} />
      </div>
    </Overlay>
  );
}
