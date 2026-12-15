import React from "react";
import { vi } from "vitest";
import { UserEvent } from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { CalendarDate } from "@internationalized/date";
import { DateValue } from "react-aria";
import { render, userClick } from "../utilities/test";
import { Calendar } from "./Calendar";

describe("<Calendar />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render calendar", () => {
    render(<Calendar />);
    expect(screen.getByText("13")).toBeInTheDocument();
  });

  it("should render at the medium size by default", () => {
    const { container } = render(<Calendar />);
    const root = container.querySelector("[data-calendar-size]");
    expect(root).toHaveAttribute("data-calendar-size", "md");
    expect(root).not.toHaveAttribute(
      "class",
      expect.stringContaining("sizeSm"),
    );
  });

  it("should render at the small size", () => {
    const { container } = render(<Calendar size="sm" />);
    const root = container.querySelector("[data-calendar-size]");
    expect(root).toHaveAttribute("data-calendar-size", "sm");
    expect(root).toHaveAttribute("class", expect.stringContaining("sizeSm"));
  });

  it("should mark today", () => {
    vi.setSystemTime(new Date(2024, 6, 15, 12));
    render(<Calendar />);
    expect(screen.getByText("15")).toHaveAttribute(
      "class",
      expect.stringContaining("isToday"),
    );
    expect(screen.getByText("16")).not.toHaveAttribute(
      "class",
      expect.stringContaining("isToday"),
    );
  });

  it("should slide the next month in from the side it came from", async () => {
    const { user } = render(
      <Calendar defaultValue={new CalendarDate(2024, 7, 4)} />,
    );
    const title = () =>
      screen.getByText(/2024/, { selector: "span" }).parentElement;
    expect(title()).not.toHaveAttribute(
      "class",
      expect.stringContaining("enter"),
    );
    await userClick(user, screen.getByRole("button", { name: "Next" }));
    expect(title()).toHaveAttribute(
      "class",
      expect.stringContaining("enterNext"),
    );
    await userClick(user, screen.getByRole("button", { name: "Previous" }));
    expect(title()).toHaveAttribute(
      "class",
      expect.stringContaining("enterPrevious"),
    );
  });

  it("should have default selected value", () => {
    render(<Calendar defaultValue={new CalendarDate(2024, 7, 4)} />);
    expect(
      screen.getByRole("heading", { name: "July 2024" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent(
      "4",
    );
  });

  it("should have minimum and maximun date that a user may select", () => {
    render(
      <Calendar
        minValue={new CalendarDate(2024, 7, 4)}
        maxValue={new CalendarDate(2024, 7, 4).add({ days: 10 })}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Thursday, July 25, 2024" }),
    ).toHaveAttribute("aria-disabled");
    expect(
      screen.getByRole("button", { name: "Friday, July 5, 2024" }),
    ).not.toHaveAttribute("aria-disabled");
  });

  it("should render past date unavailable", () => {
    const setDateUnavailable = (date: DateValue) =>
      new CalendarDate(2024, 7, 4).compare(date) > 0;
    render(
      <Calendar
        isDateUnavailable={setDateUnavailable}
        defaultValue={new CalendarDate(2024, 7, 4)}
        showDaysOutsideCurrentMonth
      />,
    );
    expect(
      screen.getByRole("heading", { name: "July 2024" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sunday, June 30, 2024" }),
    ).toHaveAttribute("aria-disabled");
    expect(
      screen.getByRole("button", { name: "Friday, July 5, 2024" }),
    ).not.toHaveAttribute("aria-disabled");
  });

  it("should be disabled", () => {
    render(<Calendar isDisabled />);
    expect(screen.getByRole("grid")).toHaveAttribute("aria-disabled");
  });

  it("should be read-only", () => {
    render(<Calendar isReadOnly />);
    expect(screen.getByRole("grid")).toHaveAttribute("aria-readonly");
  });

  it("should navigate to next and previous month", async () => {
    const { user } = render(
      <Calendar defaultValue={new CalendarDate(2024, 7, 4)} />,
    );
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

  it("should select the tenth day of each month", async () => {
    const handleChange = vi.fn();
    const { user } = render(<Calendar onChange={handleChange} />);
    await clickElement(user, screen.getByRole("button", { name: /10/i }));
    expect(handleChange).toHaveBeenCalled();
  });

  it("should show error message when date is invalid", async () => {
    render(<Calendar isInvalid errorMessage="This date is invalid" />);
    expect(screen.getByText("This date is invalid")).toBeInTheDocument();
  });

  it("should show dates outside current month", async () => {
    render(
      <Calendar
        showDaysOutsideCurrentMonth
        defaultValue={new CalendarDate(2024, 7, 4)}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Sunday, June 30, 2024" }),
    ).toBeInTheDocument();
  });
});

async function clickElement(user: UserEvent, el: HTMLElement) {
  await userClick(user, el);
}
