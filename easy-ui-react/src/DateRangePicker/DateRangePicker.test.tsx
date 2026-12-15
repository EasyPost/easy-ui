import React from "react";
import { vi } from "vitest";
import { act, screen } from "@testing-library/react";
import {
  CalendarDate,
  parseDateTime,
  startOfMonth,
  today,
  getLocalTimeZone,
} from "@internationalized/date";
import { DateValue } from "react-aria";
import { mockMatchMedia, render } from "../utilities/test";
import { DateRangePicker } from "./DateRangePicker";
import { clickElement } from "../RangeCalendar/RangeCalendar.test";

const month = 7;
const year = 2024;
const defaultValue = {
  start: new CalendarDate(year, month, 4),
  end: new CalendarDate(year, month, 10),
};

describe("<DateRangePicker />", () => {
  // Default to the single-month layout. jsdom implements matchMedia and its
  // 1024px window matches the two-month query, so tests that assume one month
  // must not depend on the environment. Tests covering the two-month layout
  // mock it explicitly.
  let restoreDefaultMatchMedia: () => void;
  beforeEach(() => {
    vi.useFakeTimers();
    restoreDefaultMatchMedia = mockMatchMedia({ getMatches: () => false });
  });
  afterEach(() => {
    restoreDefaultMatchMedia();
    vi.useRealTimers();
  });

  it("should render a date range picker", () => {
    render(<DateRangePicker aria-label="Date range picker" />);
    expect(
      screen.getByRole("button", { name: /calendar/i }),
    ).toBeInTheDocument();
  });

  it("should show two months from 720px up", async () => {
    const restoreMatchMedia = mockMatchMedia({ getMatches: () => true });
    const { user } = render(<DateRangePicker aria-label="Date range picker" />);
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    expect(screen.getAllByRole("grid")).toHaveLength(2);
    restoreMatchMedia();
  });

  it("should show one month below 720px", async () => {
    const restoreMatchMedia = mockMatchMedia({ getMatches: () => false });
    const { user } = render(<DateRangePicker aria-label="Date range picker" />);
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    expect(screen.getAllByRole("grid")).toHaveLength(1);
    restoreMatchMedia();
  });

  it("should apply the large size class", () => {
    const { container } = render(
      <DateRangePicker aria-label="Date range picker" size="lg" />,
    );
    expect(container.querySelector("[class*='datePickerLg']")).not.toBeNull();
  });

  it.each([
    ["sm", "sm"],
    ["md", "md"],
    ["lg", "md"],
  ] as const)(
    "should open a '%s' picker's calendar at '%s'",
    async (size, calendarSize) => {
      const { user } = render(
        <DateRangePicker aria-label="Date range picker" size={size} />,
      );
      await clickElement(
        user,
        screen.getByRole("button", { name: /calendar/i }),
      );
      expect(document.querySelector("[data-calendar-size]")).toHaveAttribute(
        "data-calendar-size",
        calendarSize,
      );
    },
  );

  it("should select a preset's range and show it in the calendar", async () => {
    const firstWeek = {
      start: new CalendarDate(year, month, 1),
      end: new CalendarDate(year, month, 7),
    };
    const handleChange = vi.fn();
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={defaultValue}
        onChange={handleChange}
        presets={[
          { label: "First week", value: firstWeek },
          { label: "Picked", value: defaultValue },
        ]}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    expect(screen.getByRole("button", { name: "Picked" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(
      screen.getByRole("button", { name: "First week" }),
    ).not.toHaveAttribute("aria-current");
    await clickElement(
      user,
      screen.getByRole("button", { name: "First week" }),
    );
    expect(handleChange).toHaveBeenCalledWith(firstWeek);
    expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(7);
    expect(screen.getByRole("button", { name: "First week" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("spinbutton", { name: /day, end date/i }),
    ).toHaveValue(7);
  });

  it("should give a preset's range the value's type and time", async () => {
    const handleChange = vi.fn();
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={{
          start: parseDateTime("2024-07-04T09:30"),
          end: parseDateTime("2024-07-10T17:00"),
        }}
        onChange={handleChange}
        presets={[
          {
            label: "First week",
            value: {
              start: new CalendarDate(2024, 7, 1),
              end: new CalendarDate(2024, 7, 7),
            },
          },
        ]}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    await clickElement(
      user,
      screen.getByRole("button", { name: "First week" }),
    );
    const [{ start, end }] = handleChange.mock.calls[0];
    expect(start.toString()).toBe("2024-07-01T09:30:00");
    expect(end.toString()).toBe("2024-07-07T17:00:00");
  });

  it("should apply a preset over a half-chosen range and stay open", async () => {
    const firstWeek = {
      start: new CalendarDate(year, month, 1),
      end: new CalendarDate(year, month, 7),
    };
    const handleChange = vi.fn();
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={defaultValue}
        onChange={handleChange}
        presets={[{ label: "First week", value: firstWeek }]}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    const days = screen.getAllByRole("button", { name: /, \d{4}/ });
    await clickElement(user, days[14]);
    await user.hover(days[20]);
    await clickElement(
      user,
      screen.getByRole("button", { name: "First week" }),
    );
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith(firstWeek);
    expect(screen.getByRole("grid")).toBeInTheDocument();
    expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(7);
  });

  it("should page back to a preset, with its month first", async () => {
    const restoreMatchMedia = mockMatchMedia({ getMatches: () => true });
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={defaultValue}
        presets={[
          {
            label: "Last March",
            value: {
              start: new CalendarDate(2023, 3, 6),
              end: new CalendarDate(2023, 3, 12),
            },
          },
        ]}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    const titles = () =>
      screen
        .getAllByText(/\d{4}$/, { selector: "span" })
        .map((title) => title.textContent);
    expect(titles()).toEqual(["July 2024", "August 2024"]);
    await clickElement(
      user,
      screen.getByRole("button", { name: "Last March" }),
    );
    expect(titles()).toEqual(["March 2023", "April 2023"]);
    expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(7);
    restoreMatchMedia();
  });

  it("should step back a month to a preset already partly in view", async () => {
    const restoreMatchMedia = mockMatchMedia({ getMatches: () => true });
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={defaultValue}
        presets={[
          {
            label: "Late June",
            value: {
              start: new CalendarDate(2024, 6, 20),
              end: new CalendarDate(2024, 7, 5),
            },
          },
        ]}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    await clickElement(user, screen.getByRole("button", { name: "Late June" }));
    expect(
      screen
        .getAllByText(/\d{4}$/, { selector: "span" })
        .map((title) => title.textContent),
    ).toEqual(["June 2024", "July 2024"]);
    expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(
      16,
    );
    restoreMatchMedia();
  });

  it("should open up a popover with calendar", async () => {
    const { user } = render(<DateRangePicker aria-label="Date range picker" />);
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    const dateObject = startOfMonth(today(getLocalTimeZone())).toDate(
      getLocalTimeZone(),
    );
    const name = dateObject.toLocaleString("default", {
      month: "long",
      year: "numeric",
    });
    expect(screen.getByRole("heading", { name })).toBeInTheDocument();
  });

  it("should have default selected value", async () => {
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={defaultValue}
      />,
    );
    // Dates display on the DateField
    expect(
      screen.getByRole("spinbutton", { name: /month, start date/i }),
    ).toHaveValue(month);
    expect(
      screen.getByRole("spinbutton", { name: /day, start date/i }),
    ).toHaveValue(4);
    expect(
      screen.getByRole("spinbutton", { name: /year, start date/i }),
    ).toHaveValue(year);
    expect(
      screen.getByRole("spinbutton", { name: /month, end date/i }),
    ).toHaveValue(month);
    expect(
      screen.getByRole("spinbutton", { name: /day, end date/i }),
    ).toHaveValue(10);
    expect(
      screen.getByRole("spinbutton", { name: /year, end date/i }),
    ).toHaveValue(year);
    // Open popover
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    // Dates selected in Calendar
    expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(7);
  });

  it("should have minimum and maximun date that a user may select", async () => {
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        minValue={defaultValue.start}
        maxValue={defaultValue.start.add({ days: 10 })}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    expect(
      screen.getByRole("button", { name: /Thursday, July 25, 2024/i }),
    ).toHaveAttribute("aria-disabled");
    expect(
      screen.getByRole("button", { name: /Friday, July 5, 2024/i }),
    ).not.toHaveAttribute("aria-disabled");
  });

  it("should render past date unavailable", async () => {
    const setDateUnavailable = (date: DateValue) =>
      defaultValue.start.compare(date) > 0;
    const { user } = render(
      <DateRangePicker
        aria-label="Date range picker"
        isDateUnavailable={setDateUnavailable}
        defaultValue={defaultValue}
      />,
    );
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    expect(
      screen.getByRole("heading", { name: /July 2024/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Wednesday, July 3, 2024/i }),
    ).toHaveAttribute("aria-disabled");
    expect(
      screen.getByRole("button", { name: /Friday, July 5, 2024/i }),
    ).not.toHaveAttribute("aria-disabled");
  });

  it("should be disabled", () => {
    render(<DateRangePicker aria-label="Date range picker" isDisabled />);
    expect(screen.getByRole("group")).toHaveAttribute("aria-disabled");
    const dateFields = screen.getAllByRole("spinbutton");
    dateFields.every((field) => expect(field).toHaveAttribute("aria-disabled"));
  });

  it("should mark its label when required, outside the accessible name", () => {
    render(<DateRangePicker label="Ship dates" isRequired />);
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("group", { name: "Ship dates" }),
    ).toBeInTheDocument();
  });

  it("should show error message when date is invalid", async () => {
    render(
      <DateRangePicker
        aria-label="Date range picker"
        isInvalid
        errorMessage="This date is invalid"
      />,
    );
    expect(screen.getByText("This date is invalid")).toBeInTheDocument();
  });

  it("should scroll a clipped range back to its start once focus leaves it", () => {
    render(
      <DateRangePicker
        aria-label="Date range picker"
        defaultValue={defaultValue}
      />,
    );
    const endYear = screen.getByRole("spinbutton", {
      name: /year, end date/i,
    });
    const startMonth = screen.getByRole("spinbutton", {
      name: /month, start date/i,
    });
    const dateFields = endYear.closest<HTMLElement>("[class*=dateFields]")!;

    // jsdom doesn't scroll focused elements into view, so stand in for it
    act(() => endYear.focus());
    dateFields.scrollLeft = 40;
    act(() => startMonth.focus());
    expect(dateFields.scrollLeft).toBe(40);

    act(() => startMonth.blur());
    expect(dateFields.scrollLeft).toBe(0);
  });
});
