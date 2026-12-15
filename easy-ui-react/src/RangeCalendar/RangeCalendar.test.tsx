import React from "react";
import { vi } from "vitest";
import { UserEvent } from "@testing-library/user-event";
import { act, screen } from "@testing-library/react";
import { CalendarDate } from "@internationalized/date";
import { DateValue } from "react-aria";
import { render, userClick } from "../utilities/test";
import { RangeCalendar } from "./RangeCalendar";

const defaultValue = {
  start: new CalendarDate(2024, 7, 4),
  end: new CalendarDate(2024, 7, 10),
};

describe("<RangeCalendar />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render range calendar", () => {
    render(<RangeCalendar />);
    expect(screen.getByText("13")).toBeInTheDocument();
  });

  it("should render at the medium size by default", () => {
    const { container } = render(<RangeCalendar />);
    const root = container.querySelector("[data-calendar-size]");
    expect(root).toHaveAttribute("data-calendar-size", "md");
    expect(root).not.toHaveAttribute(
      "class",
      expect.stringContaining("sizeSm"),
    );
  });

  it("should render at the small size", () => {
    const { container } = render(<RangeCalendar size="sm" />);
    const root = container.querySelector("[data-calendar-size]");
    expect(root).toHaveAttribute("data-calendar-size", "sm");
    expect(root).toHaveAttribute("class", expect.stringContaining("sizeSm"));
  });

  it("should show several months side by side, paging one at a time", async () => {
    const { user } = render(
      <RangeCalendar visibleMonths={2} defaultValue={defaultValue} />,
    );
    expect(screen.getAllByRole("grid")).toHaveLength(2);
    expect(screen.getByText("July 2024")).toBeInTheDocument();
    expect(screen.getByText("August 2024")).toBeInTheDocument();
    await clickElement(user, screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("August 2024")).toBeInTheDocument();
    expect(screen.getByText("September 2024")).toBeInTheDocument();
    expect(screen.queryByText("July 2024")).not.toBeInTheDocument();
  });

  it("should move focus by keyboard across several months", async () => {
    const { user } = render(
      <RangeCalendar visibleMonths={2} defaultValue={defaultValue} />,
    );
    const titles = () =>
      screen
        .getAllByText(/\d{4}$/, { selector: "span" })
        .map((title) => title.textContent);
    const day = (name: RegExp) => screen.getByRole("button", { name });
    act(() => day(/July 4, 2024/).focus());
    await user.keyboard("{ArrowRight}");
    expect(day(/July 5, 2024/)).toHaveFocus();
    // Into the second visible month, without paging
    await user.keyboard("{PageDown}");
    expect(day(/August 5, 2024/)).toHaveFocus();
    expect(titles()).toEqual(["July 2024", "August 2024"]);
    // Past the last visible month, its month comes first, with focus kept
    // on the day in the remounted month
    await user.keyboard("{PageDown}");
    expect(titles()).toEqual(["September 2024", "October 2024"]);
    expect(day(/September 5, 2024/)).toHaveFocus();
    // Back past the first visible month, its month comes last
    await user.keyboard("{PageUp}");
    expect(titles()).toEqual(["July 2024", "August 2024"]);
    expect(day(/August 5, 2024/)).toHaveFocus();
    // Arrowing past the last visible day works the same way
    act(() => day(/August 31, 2024/).focus());
    await user.keyboard("{ArrowRight}");
    expect(titles()).toEqual(["September 2024", "October 2024"]);
    expect(day(/September 1, 2024/)).toHaveFocus();
  });

  it.each([0, -1, 1.5, Number.NaN])(
    "should show at least one whole month when visibleMonths is %s",
    (visibleMonths) => {
      render(
        <RangeCalendar
          visibleMonths={visibleMonths}
          defaultValue={defaultValue}
        />,
      );
      expect(screen.getAllByRole("grid")).toHaveLength(1);
    },
  );

  it("should hide days outside each month when several are visible", () => {
    render(
      <RangeCalendar
        visibleMonths={2}
        defaultValue={defaultValue}
        showDaysOutsideCurrentMonth
      />,
    );
    // July 31 and August 1 each show once, in their own month
    expect(screen.getAllByText("31")).toHaveLength(2);
    expect(screen.getAllByText("1")).toHaveLength(2);
  });

  it("should draw the range as a band joining its ends", () => {
    render(<RangeCalendar defaultValue={defaultValue} />);
    const [first, ...rest] = screen.getAllByRole("gridcell", {
      selected: true,
    });
    const last = rest.pop()!;
    expect(first.firstElementChild).toHaveAttribute(
      "class",
      expect.stringContaining("rangeStart"),
    );
    for (const cell of rest) {
      expect(cell.firstElementChild).toHaveAttribute(
        "class",
        expect.stringContaining("rangeMiddle"),
      );
    }
    expect(last.firstElementChild).toHaveAttribute(
      "class",
      expect.stringContaining("rangeEnd"),
    );
  });

  it("should have default selected values", () => {
    render(<RangeCalendar defaultValue={defaultValue} />);
    expect(
      screen.getByRole("heading", { name: /July 2024/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(7);
  });

  it("should have minimum and maximun date that a user may select", () => {
    render(
      <RangeCalendar
        minValue={new CalendarDate(2024, 7, 4)}
        maxValue={new CalendarDate(2024, 7, 4).add({ days: 10 })}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Thursday, July 25, 2024/i }),
    ).toHaveAttribute("aria-disabled");
    expect(
      screen.getByRole("button", { name: /Friday, July 5, 2024/i }),
    ).not.toHaveAttribute("aria-disabled");
  });

  it("should render past date unavailable", () => {
    const setDateUnavailable = (date: DateValue) =>
      new CalendarDate(2024, 7, 4).compare(date) > 0;
    render(
      <RangeCalendar
        isDateUnavailable={setDateUnavailable}
        defaultValue={defaultValue}
        showDaysOutsideCurrentMonth
      />,
    );
    expect(
      screen.getByRole("heading", { name: /July 2024/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Sunday, June 30, 2024/i }),
    ).toHaveAttribute("aria-disabled");
    expect(
      screen.getByRole("button", { name: /Friday, July 5, 2024/i }),
    ).not.toHaveAttribute("aria-disabled");
  });

  it("should be disabled", () => {
    render(<RangeCalendar isDisabled />);
    expect(screen.getByRole("grid")).toHaveAttribute("aria-disabled");
  });

  it("should be read-only", () => {
    render(<RangeCalendar isReadOnly />);
    expect(screen.getByRole("grid")).toHaveAttribute("aria-readonly");
  });

  it("should navigate to next and previous month", async () => {
    const { user } = render(<RangeCalendar defaultValue={defaultValue} />);
    expect(
      screen.getByRole("heading", { name: "July 2024" }),
    ).toBeInTheDocument();
    await clickElement(user, screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "August 2024" }),
    ).toBeInTheDocument();
    await clickElement(user, screen.getByRole("button", { name: "Previous" }));
    expect(
      screen.getByRole("heading", { name: "July 2024" }),
    ).toBeInTheDocument();
  });

  it("should keep the months where a range was finished across them", async () => {
    const { user } = render(<RangeCalendar defaultValue={defaultValue} />);
    await clickElement(
      user,
      screen.getByRole("button", { name: /July 15, 2024/ }),
    );
    await clickElement(user, screen.getByRole("button", { name: "Next" }));
    await clickElement(user, screen.getByRole("button", { name: "Next" }));
    await clickElement(
      user,
      screen.getByRole("button", { name: /September 3, 2024/ }),
    );
    expect(
      screen.getByRole("heading", { name: "September 2024" }),
    ).toBeInTheDocument();
  });

  it("should still page forward when the selection starts before minValue", async () => {
    const { user } = render(
      <RangeCalendar
        visibleMonths={2}
        minValue={new CalendarDate(2024, 12, 8)}
        defaultValue={{
          start: new CalendarDate(2024, 11, 20),
          end: new CalendarDate(2024, 12, 10),
        }}
      />,
    );
    const titles = () =>
      screen
        .getAllByText(/\d{4}$/, { selector: "span" })
        .map((title) => title.textContent);
    expect(titles()).toEqual(["December 2024", "January 2025"]);
    await clickElement(user, screen.getByRole("button", { name: "Next" }));
    expect(titles()).toEqual(["January 2025", "February 2025"]);
  });

  it("should show error message when date is invalid", async () => {
    render(<RangeCalendar isInvalid errorMessage="This date is invalid" />);
    expect(screen.getByText("This date is invalid")).toBeInTheDocument();
  });

  it("should show dates outside current month", async () => {
    render(
      <RangeCalendar showDaysOutsideCurrentMonth defaultValue={defaultValue} />,
    );
    expect(
      screen.getByRole("button", { name: "Sunday, June 30, 2024" }),
    ).toBeInTheDocument();
  });
});

export async function clickElement(user: UserEvent, el: HTMLElement) {
  await userClick(user, el);
}
