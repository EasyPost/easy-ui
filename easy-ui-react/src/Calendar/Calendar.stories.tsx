import React from "react";
import { useLocale, DateValue } from "react-aria";
import { Meta, StoryObj } from "@storybook/react-vite";
import { InlineStoryDecorator } from "../utilities/storybook";
import {
  today,
  getLocalTimeZone,
  CalendarDate,
  isWeekend,
} from "@internationalized/date";

import { Calendar, CalendarProps } from "./Calendar";

type Story = StoryObj<typeof Calendar>;

const Template = (args: CalendarProps) => <Calendar {...args} />;

const meta: Meta<typeof Calendar> = {
  title: "Components/Calendar/Calendar",
  args: {
    isDisabled: false,
    isReadOnly: false,
    showDaysOutsideCurrentMonth: false,
  },
  parameters: {
    controls: {
      exclude: [
        "onChange",
        "isDateUnavailable",
        "value",
        "defaultValue",
        "minValue",
        "maxValue",
      ],
    },
  },
  component: Calendar,
  decorators: [InlineStoryDecorator],
};

export default meta;

export const Default: Story = {
  render: Template.bind({}),
};

export const DefaultValue: Story = {
  render: () => <Calendar defaultValue={new CalendarDate(2024, 7, 4)} />,
};

export const LimitAvailableDates: Story = {
  render: () => (
    <Calendar
      defaultValue={new CalendarDate(2024, 7, 25)}
      minValue={new CalendarDate(2024, 7, 24)}
      maxValue={new CalendarDate(2024, 8, 5)}
    />
  ),
};

export const DatesAvailability: Story = {
  render: () => (
    // Date before today is unavailable
    <Calendar
      showDaysOutsideCurrentMonth
      isDateUnavailable={(date: DateValue) =>
        today(getLocalTimeZone()).compare(date) > 0
      }
    />
  ),
};

export const ShowDaysOutsideCurrentMonth: Story = {
  render: Template.bind({}),
  args: {
    showDaysOutsideCurrentMonth: true,
  },
};

export const ControlledSelection: Story = {
  render: () => {
    const [date, setDate] = React.useState<DateValue>(() =>
      today(getLocalTimeZone()),
    );
    const handleChange = (v: DateValue) => {
      setDate(v);
    };

    return <Calendar value={date} onChange={handleChange} />;
  },
};

export const InvalidSelection: Story = {
  render: () => {
    const [date, setDate] = React.useState<DateValue>(() =>
      today(getLocalTimeZone()),
    );
    const { locale } = useLocale();
    const handleChange = (v: DateValue) => {
      setDate(v);
    };
    const isInvalid = isWeekend(date, locale);

    return (
      <Calendar
        value={date}
        onChange={handleChange}
        isInvalid={isInvalid}
        errorMessage={isInvalid && "Weekend is not available"}
      />
    );
  },
};

export const DisabledCalendar: Story = {
  render: Template.bind({}),
  args: {
    isDisabled: true,
  },
};

export const ReadonlyCalendar: Story = {
  render: Template.bind({}),
  args: {
    isReadOnly: true,
  },
};

// Exploration: lighter alternatives to the navy header bars, side by side.
// Each option overrides the calendar's header tokens on its root element.
const headerColorOptions: {
  key: string;
  label: string;
  tokens?: Record<string, string>;
}[] = [
  { key: "current", label: "Current: primary.800 / primary.700" },
  {
    key: "primary-050",
    label: "Tinted: primary.050 (recommended)",
    tokens: {
      "header-color-background": "var(--ezui-color-primary-050)",
      "weekdays-color-background": "var(--ezui-color-primary-050)",
      "header-color-text": "var(--ezui-color-primary-800)",
      "weekdays-color-text": "var(--ezui-color-neutral-600)",
    },
  },
  {
    key: "plain",
    label: "Plain: no header color",
    tokens: {
      "header-color-background": "var(--ezui-color-neutral-000)",
      "weekdays-color-background": "var(--ezui-color-neutral-000)",
      "header-color-text": "var(--ezui-color-primary-800)",
      "weekdays-color-text": "var(--ezui-color-neutral-600)",
    },
  },
  {
    key: "neutral-100",
    label: "neutral.100",
    tokens: {
      "header-color-background": "var(--ezui-color-neutral-100)",
      "weekdays-color-background": "var(--ezui-color-neutral-100)",
      "header-color-text": "var(--ezui-color-primary-800)",
      "weekdays-color-text": "var(--ezui-color-neutral-600)",
    },
  },
];

const headerColorOptionStyles = headerColorOptions
  .filter((option) => option.tokens)
  .map(
    (option) =>
      `[data-header-option="${option.key}"] > div > div { ${Object.entries(
        option.tokens!,
      )
        .map(([prop, value]) => `--ezui-c-calendar-${prop}: ${value};`)
        .join(" ")} }`,
  )
  .join("\n");

export const HeaderColorOptions: Story = {
  render: () => (
    <>
      <style>{headerColorOptionStyles}</style>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 32 }}>
        {headerColorOptions.map((option) => (
          <div key={option.key} style={{ display: "grid", gap: 8 }}>
            <span style={{ fontFamily: "sans-serif", fontSize: 14 }}>
              {option.label}
            </span>
            <div data-header-option={option.key}>
              <Calendar
                aria-label={option.label}
                defaultValue={new CalendarDate(2026, 12, 9)}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  ),
};
