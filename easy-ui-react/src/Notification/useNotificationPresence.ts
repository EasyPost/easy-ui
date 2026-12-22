import { Key, useCallback, useState } from "react";
import { QueuedNotification } from "./Notification";

export type PresentNotification = {
  /**
   * The `toast` name here is an artifact of react-stately.
   */
  toast: QueuedNotification;

  /**
   * Whether the notification has left the queue and is playing its exit
   * animation.
   */
  isExiting: boolean;
};

/**
 * Keeps notifications rendered after they leave the queue until their exit
 * animations finish.
 *
 * @remarks
 * A notification that leaves stays where it was, just before the next
 * notification that followed it and is still visible, or at the end if none
 * did. The queue puts new notifications first, so when one replaces another,
 * the outgoing one comes second.
 */
export function useNotificationPresence(
  visibleToasts: readonly QueuedNotification[],
) {
  const [notifications, setNotifications] = useState<PresentNotification[]>(
    () => visibleToasts.map((toast) => ({ toast, isExiting: false })),
  );
  const [lastVisibleToasts, setLastVisibleToasts] = useState(visibleToasts);
  if (visibleToasts !== lastVisibleToasts) {
    setLastVisibleToasts(visibleToasts);
    setNotifications((previous) => merge(previous, visibleToasts));
  }

  const onExited = useCallback((key: Key) => {
    setNotifications((previous) =>
      previous.filter(
        (notification) =>
          !(notification.isExiting && notification.toast.key === key),
      ),
    );
  }, []);

  return { notifications, onExited };
}

function merge(
  previous: PresentNotification[],
  visibleToasts: readonly QueuedNotification[],
) {
  const visibleKeys = new Set(visibleToasts.map((toast) => toast.key));
  const exitingBefore = new Map<Key, PresentNotification[]>();
  let exiting: PresentNotification[] = [];
  for (const notification of previous) {
    if (visibleKeys.has(notification.toast.key)) {
      if (exiting.length > 0) {
        exitingBefore.set(notification.toast.key, exiting);
        exiting = [];
      }
    } else {
      exiting.push({ toast: notification.toast, isExiting: true });
    }
  }
  const next: PresentNotification[] = [];
  for (const toast of visibleToasts) {
    next.push(...(exitingBefore.get(toast.key) ?? []));
    next.push({ toast, isExiting: false });
  }
  next.push(...exiting);
  return next;
}
