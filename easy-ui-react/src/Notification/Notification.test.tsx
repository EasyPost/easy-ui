import { act, screen } from "@testing-library/react";
import { UserEvent } from "@testing-library/user-event";
import React from "react";
import { vi } from "vitest";
import { Button } from "../Button";
import {
  NotificationProps,
  useNotification,
  NotificationProvider,
} from "./Notification";
import { TOAST_TIMEOUT_DURATION } from "./NotificationQueue";
import { mockGetComputedStyle, render, userClick } from "../utilities/test";

describe("<Notification />", () => {
  let restoreGetComputedStyle: () => void;

  beforeEach(() => {
    restoreGetComputedStyle = mockGetComputedStyle();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    restoreGetComputedStyle();
  });

  it("should render an alert notification", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger type="alert" message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("should render a toast notification", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("should render a notification with a visible message", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.getByText("Hello World")).toBeInTheDocument();
  });

  it("checks that toast notifications disappear after 4000ms", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    act(() => {
      vi.advanceTimersByTime(TOAST_TIMEOUT_DURATION);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("checks that alert notifications can be dismissed", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger type="alert" message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    await clickNotification(user, screen.getAllByRole("button")[1]);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("should render a notification with appropriate status styles applied", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger
          type="alert"
          message="Hello World"
          status="promotional"
        />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.getByRole("alertdialog")).toHaveAttribute(
      "class",
      expect.stringContaining("statusPromotional"),
    );
  });

  it("should render a notification with appropriate type styles applied", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger type="alert" message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.getByRole("alertdialog")).toHaveAttribute(
      "class",
      expect.stringContaining("typeAlert"),
    );
  });

  it("should render a notification with an icon", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger message="Hello World" />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("should render a notification without an icon", async () => {
    const { user } = render(
      <NotificationProvider>
        <SimulatedNotificationTrigger message="Hello World" hasIcon={false} />
      </NotificationProvider>,
    );
    await clickNotification(user, screen.getByRole("button"));
    expect(screen.queryByRole("img", { hidden: true })).not.toBeInTheDocument();
  });

  it("should keep useNotification()'s value the same across renders", async () => {
    const effect = vi.fn();
    function Recorder() {
      const notification = useNotification();
      React.useEffect(() => effect(notification), [notification]);
      return null;
    }
    const { user } = render(
      <NotificationProvider>
        <Recorder />
        <SimulatedNotificationTrigger type="alert" message="Hello World" />
      </NotificationProvider>,
    );
    const mountCalls = effect.mock.calls.length;
    await clickNotification(user, screen.getByRole("button"));
    await clickNotification(user, screen.getAllByRole("button")[1]);
    expect(effect).toHaveBeenCalledTimes(mountCalls);
  });

  describe("exit animation", () => {
    // JSDOM has no Web Animations API, so a notification normally unmounts as
    // soon as it leaves the queue. Fake `getAnimations` to stand in for the
    // CSS exit animation a browser would report.
    const originalGetAnimations = Element.prototype.getAnimations;

    afterEach(() => {
      if (originalGetAnimations) {
        Element.prototype.getAnimations = originalGetAnimations;
      } else {
        delete (Element.prototype as Partial<Element>).getAnimations;
      }
    });

    function mockExitAnimations() {
      let finishExit = () => {};
      const finished = new Promise<void>((resolve) => {
        finishExit = resolve;
      });
      Element.prototype.getAnimations = function (this: Element) {
        if (!this.hasAttribute("data-exiting")) {
          return [];
        }
        return [
          { effect: { target: this }, playState: "running", finished },
        ] as unknown as Animation[];
      };
      return finishExit;
    }

    it("should keep a replaced notification after the new one until its exit animation finishes", async () => {
      const { user } = render(
        <NotificationProvider>
          <SimulatedNotificationTrigger type="alert" message="Hello World" />
        </NotificationProvider>,
      );
      await clickNotification(user, screen.getByRole("button"));
      const first = screen.getByRole("alertdialog");
      const finishExit = mockExitAnimations();

      await clickNotification(
        user,
        screen.getByRole("button", { name: "Trigger" }),
      );

      expect(first).toHaveAttribute("data-exiting");
      expect(first).toHaveAttribute("inert");
      const incoming = first.previousElementSibling;
      expect(incoming).not.toBeNull();
      expect(incoming).not.toHaveAttribute("data-exiting");

      await act(async () => {
        finishExit();
      });

      expect(first).not.toBeInTheDocument();
      expect(screen.getByRole("alertdialog")).toBe(incoming);
    });

    it("should keep each rapidly replaced notification, newest first, until its exit finishes", async () => {
      const { user } = render(
        <NotificationProvider>
          <SimulatedNotificationTrigger type="alert" message="Hello World" />
        </NotificationProvider>,
      );
      const trigger = screen.getByRole("button", { name: "Trigger" });
      await clickNotification(user, trigger);
      const finishExit = mockExitAnimations();
      await clickNotification(user, trigger);
      await clickNotification(user, trigger);

      const alerts = screen.getAllByRole("alertdialog");
      expect(alerts).toHaveLength(3);
      expect(alerts.map((alert) => alert.hasAttribute("data-exiting"))).toEqual(
        [false, true, true],
      );

      await act(async () => {
        finishExit();
      });

      expect(screen.getAllByRole("alertdialog")).toEqual([alerts[0]]);
    });

    it("should let overlapping exits finish independently, in any order", async () => {
      const { user } = render(
        <NotificationProvider>
          <SimulatedNotificationTrigger type="alert" message="Hello World" />
        </NotificationProvider>,
      );
      // each exiting notification gets its own animation to finish
      const finishers = new Map<Element, () => void>();
      Element.prototype.getAnimations = function (this: Element) {
        if (!this.hasAttribute("data-exiting")) {
          return [];
        }
        const finished = new Promise<void>((resolve) => {
          finishers.set(this, resolve);
        });
        return [
          { effect: { target: this }, playState: "running", finished },
        ] as unknown as Animation[];
      };
      const trigger = screen.getByRole("button", { name: "Trigger" });
      await clickNotification(user, trigger);
      await clickNotification(user, trigger);
      await clickNotification(user, trigger);
      const [newest, second, oldest] = screen.getAllByRole("alertdialog");
      expect(finishers.size).toBe(2);

      // the newer exit finishes first, out of the order they started
      await act(async () => {
        finishers.get(second)!();
      });
      expect(second).not.toBeInTheDocument();
      expect(oldest).toHaveAttribute("data-exiting");
      expect(screen.getAllByRole("alertdialog")).toEqual([newest, oldest]);

      await act(async () => {
        finishers.get(oldest)!();
      });
      expect(screen.getAllByRole("alertdialog")).toEqual([newest]);
      expect(newest).not.toHaveAttribute("data-exiting");
    });

    it("should show a notification that arrives as another's exit finishes", async () => {
      const { user } = render(
        <NotificationProvider>
          <SimulatedNotificationTrigger type="alert" message="Hello World" />
        </NotificationProvider>,
      );
      const finishers = new Map<Element, () => void>();
      Element.prototype.getAnimations = function (this: Element) {
        if (!this.hasAttribute("data-exiting")) {
          return [];
        }
        const finished = new Promise<void>((resolve) => {
          finishers.set(this, resolve);
        });
        return [
          { effect: { target: this }, playState: "running", finished },
        ] as unknown as Animation[];
      };
      const trigger = screen.getByRole("button", { name: "Trigger" });
      await clickNotification(user, trigger);
      await clickNotification(user, trigger);
      const [second, first] = screen.getAllByRole("alertdialog");

      // the first exit finishes in the same batch as a third notification
      // replaces the second
      await act(async () => {
        finishers.get(first)!();
        trigger.click();
      });

      const [third, ...rest] = screen.getAllByRole("alertdialog");
      expect(first).not.toBeInTheDocument();
      expect(rest).toEqual([second]);
      expect(second).toHaveAttribute("data-exiting");
      expect(third).not.toHaveAttribute("data-exiting");

      await act(async () => {
        finishers.get(second)!();
      });
      expect(screen.getAllByRole("alertdialog")).toEqual([third]);
    });

    it("should remove a notification whose exit animation is canceled", async () => {
      const { user } = render(
        <NotificationProvider>
          <SimulatedNotificationTrigger type="alert" message="Hello World" />
        </NotificationProvider>,
      );
      const trigger = screen.getByRole("button", { name: "Trigger" });
      await clickNotification(user, trigger);
      const first = screen.getByRole("alertdialog");
      // canceling an animation rejects its `finished`
      const canceled = Promise.reject(new DOMException("", "AbortError"));
      canceled.catch(() => {});
      Element.prototype.getAnimations = function (this: Element) {
        if (!this.hasAttribute("data-exiting")) {
          return [];
        }
        return [
          {
            effect: { target: this },
            playState: "running",
            finished: canceled,
          },
        ] as unknown as Animation[];
      };

      await clickNotification(user, trigger);
      await act(async () => {});

      expect(first).not.toBeInTheDocument();
      expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    });

    it("should remove a toast and its region once its timeout exit finishes", async () => {
      const { user } = render(
        <NotificationProvider>
          <SimulatedNotificationTrigger type="toast" message="Hello World" />
        </NotificationProvider>,
      );
      await clickNotification(user, screen.getByRole("button"));
      const toast = screen.getByRole("status");
      const finishExit = mockExitAnimations();

      act(() => {
        vi.advanceTimersByTime(TOAST_TIMEOUT_DURATION);
      });
      expect(toast).toHaveAttribute("data-exiting");

      await act(async () => {
        finishExit();
      });

      expect(toast).not.toBeInTheDocument();
      expect(screen.queryByRole("region")).not.toBeInTheDocument();
    });
  });

  it("should not loop when an effect keyed on useNotification() shows and closes an alert", () => {
    const show = vi.fn();
    function EffectAlert() {
      const notification = useNotification();
      React.useEffect(() => {
        show();
        notification.showErrorAlert({ message: "Hello World" });
        return () => notification.closeActiveNotification();
      }, [notification]);
      return null;
    }
    render(
      <NotificationProvider>
        <EffectAlert />
      </NotificationProvider>,
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    // StrictMode may run the effect twice on mount, but never more
    expect(show.mock.calls.length).toBeLessThanOrEqual(2);
  });
});

async function clickNotification(user: UserEvent, el: HTMLElement) {
  await userClick(user, el);
}

function SimulatedNotificationTrigger(props: NotificationProps) {
  const {
    type = "toast",
    message,
    status = "success",
    hasIcon = true,
    onDismiss,
  } = props;
  const notification = useNotification();
  const handlePress = () => {
    if (type === "toast") {
      if (status === "promotional") {
        notification.showPromotionalToast({ message, hasIcon });
      } else {
        notification.showSuccessToast({ message, hasIcon });
      }
    } else {
      if (status === "promotional") {
        notification.showPromotionalAlert({ message, hasIcon, onDismiss });
      } else {
        notification.showSuccessAlert({ message, hasIcon, onDismiss });
      }
    }
  };

  return <Button onPress={handlePress}>Trigger</Button>;
}
