import { AriaToastRegionProps, useToastRegion } from "react-aria";
import React, { Key, useEffect, useRef } from "react";
import {
  Notification,
  NotificationInternalState,
  QueuedNotification,
} from "./Notification";
import { usePresenceAnimation } from "../utilities/useOverlayPresence";
import { PresentNotification } from "./useNotificationPresence";
import styles from "./Notification.module.scss";

export type NotificationRegionProps = AriaToastRegionProps & {
  /**
   * Holds the internal state for notifications and the functions that directly
   * interact with the queue object. Consumers do not see this state.
   */
  state: NotificationInternalState;

  /**
   * The notifications to render, including ones playing their exit animation,
   * from `useNotificationPresence`.
   */
  notifications: PresentNotification[];

  /**
   * Called when a notification's exit animation finishes.
   */
  onExited: (key: Key) => void;
};

/**
 * @privateRemarks
 * This component is responsible for rendering individual notifications into
 * a region.
 */
export function NotificationRegion(props: NotificationRegionProps) {
  const { state, notifications, onExited } = props;
  const ref = React.useRef(null);
  const { regionProps } = useToastRegion(props, state, ref);
  /**
   * `visibleToasts` and `toast` are artifacts of react-stately and in
   * Easy UI `visibleToasts` is being treated as `visibleNotifications` and
   * similarly, `toast` here is being treated as a `notification`.
   */
  return (
    <div {...regionProps} ref={ref} className={styles.region}>
      {notifications.map(({ toast, isExiting }) => (
        <PresentNotificationItem
          key={toast.key}
          toast={toast}
          state={state}
          isExiting={isExiting}
          onExited={onExited}
        />
      ))}
    </div>
  );
}

function PresentNotificationItem({
  toast,
  state,
  isExiting,
  onExited,
}: {
  toast: QueuedNotification;
  state: NotificationInternalState;
  isExiting: boolean;
  onExited: (key: Key) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Sets `data-exiting` on the notification while it plays its exit
  // animation (see `.Notification[data-exiting]`).
  const isAnimatingOut = usePresenceAnimation(ref, !isExiting, getLayers);
  const isDone = isExiting && !isAnimatingOut;
  useEffect(() => {
    if (isDone) {
      onExited(toast.key);
    }
  }, [isDone, onExited, toast.key]);
  return (
    <Notification ref={ref} toast={toast} state={state} isExiting={isExiting} />
  );
}

function getLayers(element: HTMLElement) {
  return [{ target: element, pseudoElement: null }];
}
