import CalendarMonthIcon from "@easypost/easy-ui-icons/CalendarMonth";
import { Meta, StoryObj } from "@storybook/react-vite";
import React, { useCallback } from "react";
import { HorizontalStack } from "../HorizontalStack";
import { Icon } from "../Icon";
import {
  FedExLogoImg,
  InlineStoryDecorator,
  UPSLogoImg,
  createColorTokensControl,
} from "../utilities/storybook";
import {
  Item,
  MultiSelect,
  useAsyncList,
  useFilter,
  useListData,
} from "./MultiSelect";

const fruits = [
  { key: 1, label: "Apple" },
  { key: 2, label: "Banana" },
  { key: 3, label: "Cherry" },
  { key: 4, label: "Date" },
  { key: 5, label: "Elderberry" },
  { key: 6, label: "Fig" },
  { key: 7, label: "Grape" },
  { key: 8, label: "Honeydew" },
  { key: 9, label: "Kiwi" },
  { key: 10, label: "Lemon" },
  { key: 11, label: "Mango" },
  { key: 12, label: "Nectarine" },
  { key: 13, label: "Orange" },
  { key: 14, label: "Papaya" },
  { key: 15, label: "Quince" },
  { key: 16, label: "Raspberry" },
  { key: 17, label: "Strawberry" },
  { key: 18, label: "Tangerine" },
  { key: 19, label: "Ugli Fruit" },
  { key: 20, label: "Watermelon" },
] as const satisfies Item[];

type Story = StoryObj<typeof MultiSelect>;

const meta: Meta<typeof MultiSelect> = {
  title: "Components/MultiSelect",
  component: MultiSelect,
  args: {},
  argTypes: {
    pillBackground: createColorTokensControl(),
  },
  decorators: [
    (Story) => (
      <div style={{ display: "inline-flex", width: "100%", maxWidth: 600 }}>
        <Story />
      </div>
    ),
    InlineStoryDecorator,
  ],
};

export default meta;

export const StandardDropdown: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={10}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

/**
 * `pillOverflow="collapse"` keeps the field to one line. The pills that
 * don't fit are counted in a "+N" pill, and the field opens out over the
 * content below while it has focus, so the layout around it never moves.
 */
export const CollapsedPills: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>(
      fruits.slice(0, 5),
    );
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({ initialItems: fruits, filter });
    return (
      <div style={{ maxWidth: 320 }}>
        <MultiSelect
          dropdownItems={list.items}
          inputValue={list.filterText}
          onInputChange={list.setFilterText}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
          disabledKeys={selectedItems.map((item) => item.key)}
          placeholder="Select a fruit"
          pillOverflow="collapse"
          renderPill={(item) => <MultiSelect.Pill label={item.label} />}
        >
          {(item) => (
            <MultiSelect.Option textValue={item.label}>
              <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
            </MultiSelect.Option>
          )}
        </MultiSelect>
        <p>Content below the field stays put as it opens out.</p>
      </div>
    );
  },
};

export const AsyncDropdown: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      { key: 1, label: "Apple", icon: FedExLogoImg },
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const list = useAsyncList<Item>({
      initialSelectedKeys: [1],
      async load({ filterText }) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        return {
          items: fruits.filter((fruit) => {
            return filterText ? contains(fruit.label, filterText) : true;
          }),
        };
      },
    });
    return (
      <MultiSelect
        isLoading={list.isLoading}
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={10}
        renderPill={(item) => <MultiSelect.Pill label={item.label} />}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const WithIcons: Story = {
  render: () => {
    const carriers = [
      { key: 1, label: "UPS", icon: UPSLogoImg },
      { key: 2, label: "FedEx", icon: FedExLogoImg },
    ] as const satisfies Item[];
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      carriers[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: carriers,
      filter,
    });
    return (
      <MultiSelect
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a carrier"
        maxItemsUntilScroll={10}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <HorizontalStack gap="1" blockAlign="center">
              {item.icon && <Icon symbol={item.icon} />}
              <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
            </HorizontalStack>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const WithStartIcon: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        iconAtStart={CalendarMonthIcon}
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={10}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const SmallMultiSelect: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        size="sm"
        iconAtStart={CalendarMonthIcon}
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={10}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const LargeMultiSelect: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        size="lg"
        iconAtStart={CalendarMonthIcon}
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={10}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const DisabledKeys: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        disabledKeys={selectedItems.map((item) => item.key)}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={10}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <HorizontalStack gap="1" blockAlign="center">
              {item.icon && <Icon symbol={item.icon} />}
              <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
            </HorizontalStack>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const MaxItemsUntilScroll: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        disabledKeys={selectedItems.map((item) => item.key)}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        maxItemsUntilScroll={4}
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <HorizontalStack gap="1" blockAlign="center">
              {item.icon && <Icon symbol={item.icon} />}
              <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
            </HorizontalStack>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const PillBackground: Story = {
  args: {
    pillBackground: "neutral.050",
  },
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        disabledKeys={selectedItems.map((item) => item.key)}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
        pillBackground="neutral.050"
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <HorizontalStack gap="1" blockAlign="center">
              {item.icon && <Icon symbol={item.icon} />}
              <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
            </HorizontalStack>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};

export const PillBorder: Story = {
  render: () => {
    const [selectedItems, setSelectedItems] = React.useState<Item[]>([
      fruits[0],
    ]);
    const { contains } = useFilter({ sensitivity: "base" });
    const filter = useCallback(
      (item: Item, filterText: string) => contains(item.label, filterText),
      [contains],
    );
    const list = useListData<Item>({
      initialSelectedKeys: selectedItems.map((i) => i.key),
      initialItems: fruits,
      filter,
    });
    return (
      <MultiSelect
        dropdownItems={list.items}
        inputValue={list.filterText}
        onInputChange={list.setFilterText}
        disabledKeys={selectedItems.map((item) => item.key)}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        placeholder="Select a fruit"
        renderPill={(item) => (
          <MultiSelect.Pill icon={item.icon} label={item.label} />
        )}
        pillBackground="neutral.050"
        isPillBorderless
      >
        {(item) => (
          <MultiSelect.Option textValue={item.label}>
            <HorizontalStack gap="1" blockAlign="center">
              {item.icon && <Icon symbol={item.icon} />}
              <MultiSelect.OptionText>{item.label}</MultiSelect.OptionText>
            </HorizontalStack>
          </MultiSelect.Option>
        )}
      </MultiSelect>
    );
  },
};
