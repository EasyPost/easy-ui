import { Key, useCallback, useMemo, useState } from "react";
import { useIsomorphicLayoutEffect } from "../utilities/react";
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
  // What was last committed, including notifications still exiting.
  const [committed, setCommitted] = useState<PresentNotification[]>(() =>
    visibleToasts.map((toast) => ({ toast, isExiting: false })),
  );

  // Shown straight from the current queue snapshot, so a queue update always
  // shows its notifications in the render that sees it, rather than through
  // a render-phase state update React could drop when it skips a pending
  // exit removal.
  const notifications = useMemo(
    () => merge(committed, visibleToasts),
    [committed, visibleToasts],
  );

  // Commit the merge as a normal update, which React replays in order with
  // exit removals, so notifications that start exiting are remembered.
  useIsomorphicLayoutEffect(() => {
    setCommitted((previous) => {
      const next = merge(previous, visibleToasts);
      return isSameList(previous, next) ? previous : next;
    });
  }, [visibleToasts]);

  const onExited = useCallback((key: Key) => {
    setCommitted((previous) =>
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

function isSameList(a: PresentNotification[], b: PresentNotification[]) {
  return (
    a.length === b.length &&
    a.every(
      (notification, index) =>
        notification.toast === b[index].toast &&
        notification.isExiting === b[index].isExiting,
    )
  );
}
