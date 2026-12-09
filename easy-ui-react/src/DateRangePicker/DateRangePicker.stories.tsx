import React from "react";
import { Meta, StoryObj } from "@storybook/react-vite";
import {
  today,
  getLocalTimeZone,
  startOfMonth,
  endOfMonth,
} from "@internationalized/date";
import { DateRange } from "react-aria";
import { InputDecorator } from "../utilities/storybook";
import { TextField } from "../TextField";
import { DateRangePicker, DateRangePickerProps } from "./DateRangePicker";

type Story = StoryObj<typeof DateRangePicker>;

const meta: Meta<typeof DateRangePicker> = {
  title: "Components/DatePicker/DateRangePicker",
  component: DateRangePicker,
  args: { "aria-label": "Range date picker" },
  decorators: [InputDecorator],
};

export default meta;

const Template = (args: DateRangePickerProps) => <DateRangePicker {...args} />;

export const Standalone: Story = {
  render: Template.bind({}),
};

export const DefaultValue: Story = {
  render: Template.bind({}),
  args: {
    defaultValue: {
      start: today(getLocalTimeZone()).subtract({ days: 7 }),
      end: today(getLocalTimeZone()),
    },
  },
};

export const Label: Story = {
  render: () => (
    <>
      <TextField label="Text field" placeholder="Placeholder text" />
      <DateRangePicker label="Date range picker" />
      <DateRangePicker size="sm" label="Small date range picker" />
      <DateRangePicker size="lg" label="Large date range picker" />
    </>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <>
      {(
        [
          ["sm", "Small"],
          ["md", "Medium"],
          ["lg", "Large"],
        ] as const
      ).map(([size, name]) => (
        <DateRangePicker
          key={size}
          {...args}
          size={size}
          aria-label={`${name} date range picker`}
        />
      ))}
    </>
  ),
};

const now = today(getLocalTimeZone());
const lastMonth = now.subtract({ months: 1 });

export const Presets: Story = {
  render: Template.bind({}),
  args: {
    label: "Date range",
    presets: [
      { label: "Today", value: { start: now, end: now } },
      {
        label: "Last 7 days",
        value: { start: now.subtract({ days: 6 }), end: now },
      },
      {
        label: "Last 30 days",
        value: { start: now.subtract({ days: 29 }), end: now },
      },
      {
        label: "Last 90 days",
        value: { start: now.subtract({ days: 89 }), end: now },
      },
      {
        label: "This month",
        value: { start: startOfMonth(now), end: endOfMonth(now) },
      },
      {
        label: "Last month",
        value: { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) },
      },
    ],
  },
};

export const NarrowWidth: Story = {
  render: (args) => (
    <div style={{ maxWidth: 240, width: "100%" }}>
      <DateRangePicker {...args} />
    </div>
  ),
  args: {
    defaultValue: {
      start: today(getLocalTimeZone()).subtract({ days: 7 }),
      end: today(getLocalTimeZone()),
    },
  },
};

export const LimitAvailableDates: Story = {
  render: Template.bind({}),
  args: {
    minValue: today(getLocalTimeZone()).subtract({ days: 10 }),
    maxValue: today(getLocalTimeZone()),
  },
};

export const DatesAvailability: Story = {
  render: Template.bind({}),
  args: {
    isDateUnavailable: (date) => today(getLocalTimeZone()).compare(date) > 0,
  },
};

export const ControlledSelection: Story = {
  render: () => {
    const [date, setDate] = React.useState<DateRange | null>(null);
    return (
      <DateRangePicker
        value={date}
        onChange={setDate}
        aria-label="Range date picker"
      />
    );
  },
};

export const InvalidSelection: Story = {
  render: () => {
    const [date, setDate] = React.useState<DateRange | null>(() => ({
      start: today(getLocalTimeZone()).subtract({ days: 7 }),
      end: today(getLocalTimeZone()),
    }));

    const isInvalid = date ? date.end.compare(date.start) >= 7 : false;

    return (
      <DateRangePicker
        aria-label="Range date picker"
        value={date}
        onChange={setDate}
        isInvalid={isInvalid}
        errorMessage={isInvalid && "Limit to max 7 days selection"}
      />
    );
  },
};

export const Disabled: Story = {
  render: Template.bind({}),
  args: {
    isDisabled: true,
  },
};
