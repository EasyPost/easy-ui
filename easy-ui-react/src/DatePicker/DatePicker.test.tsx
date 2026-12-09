import React from "react";
import { vi } from "vitest";
import { screen } from "@testing-library/react";
import {
  CalendarDate,
  startOfMonth,
  today,
  getLocalTimeZone,
} from "@internationalized/date";
import { DateValue } from "react-aria";
import { render } from "../utilities/test";
import { TextField } from "../TextField";
import { DatePicker } from "./DatePicker";
import { clickElement } from "../RangeCalendar/RangeCalendar.test";

const month = 7;
const year = 2024;
const defaultValue = new CalendarDate(year, month, 4);

describe("<DatePicker />", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render a date picker", () => {
    render(<DatePicker aria-label="Date picker" />);
    expect(
      screen.getByRole("button", { name: /calendar/i }),
    ).toBeInTheDocument();
  });

  it("should open up a popover with calendar", async () => {
    const { user } = render(<DatePicker aria-label="Date picker" />);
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
      <DatePicker aria-label="Date picker" defaultValue={defaultValue} />,
    );
    // Date display on the DateField
    expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveValue(
      month,
    );
    expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveValue(4);
    expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveValue(year);
    // Open popover
    await clickElement(user, screen.getByRole("button", { name: /calendar/i }));
    // Date selected in Calendar
    expect(screen.getByRole("gridcell", { name: "4" })).toHaveAttribute(
      "aria-selected",
    );
  });

  it("should have minimum and maximun date that a user may select", async () => {
    const { user } = render(
      <DatePicker
        aria-label="Date picker"
        minValue={defaultValue}
        maxValue={defaultValue.add({ days: 10 })}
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
      defaultValue.compare(date) > 0;
    const { user } = render(
      <DatePicker
        aria-label="Date picker"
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

  it("should apply the large size class", () => {
    const { container } = render(
      <DatePicker aria-label="Date picker" size="lg" />,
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
        <DatePicker aria-label="Date picker" size={size} />,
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

  it("should be disabled", () => {
    render(<DatePicker aria-label="Date picker" isDisabled />);
    expect(screen.getByRole("group")).toHaveAttribute("aria-disabled");
    const dateFields = screen.getAllByRole("spinbutton");
    dateFields.every((field) => expect(field).toHaveAttribute("aria-disabled"));
  });

  it("should mark its label when required, outside the accessible name", () => {
    render(<DatePicker label="Ship date" isRequired />);
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("group", { name: "Ship date" }),
    ).toBeInTheDocument();
  });

  it("should render its label like other input fields", () => {
    render(
      <>
        <TextField label="Text field" />
        <DatePicker label="Date picker" />
      </>,
    );
    const textFieldLabel = screen.getByText("Text field");
    const datePickerLabel = screen.getByText("Date picker");
    expect(datePickerLabel.tagName).toBe(textFieldLabel.tagName);
    expect(datePickerLabel.className).toBe(textFieldLabel.className);
    expect(datePickerLabel.getAttribute("style")).toBe(
      textFieldLabel.getAttribute("style"),
    );
    expect(datePickerLabel.parentElement?.className).toBe(
      textFieldLabel.parentElement?.className,
    );
  });

  it("should show error message when date is invalid", async () => {
    render(
      <DatePicker
        aria-label="Date picker"
        isInvalid
        errorMessage="This date is invalid"
      />,
    );
    expect(screen.getByText("This date is invalid")).toBeInTheDocument();
  });
});
