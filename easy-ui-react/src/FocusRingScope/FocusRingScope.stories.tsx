import { Meta, StoryObj } from "@storybook/react-vite";
import AddIcon from "@easypost/easy-ui-icons/Add";
import ChevronRightIcon from "@easypost/easy-ui-icons/ChevronRight400";
import DeleteIcon from "@easypost/easy-ui-icons/Delete";
import EditIcon from "@easypost/easy-ui-icons/Edit";
import React, { CSSProperties, ReactNode } from "react";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { Icon } from "../Icon";
import { IconButton } from "../IconButton";
import { Link } from "../Link";
import { Text } from "../Text";
import { TextField } from "../TextField";
import { Toggle } from "../Toggle";
import { UnstyledButton } from "../UnstyledButton";
import { FocusRingScope, FocusRingScopeProps } from "./FocusRingScope";
import styles from "./FocusRingScopeStories.module.scss";

type Story = StoryObj<typeof FocusRingScope>;

const meta: Meta<typeof FocusRingScope> = {
  title: "Components/FocusRingScope",
  component: FocusRingScope,
  args: { placement: "inside" },
  argTypes: {
    placement: { control: "inline-radio", options: ["inside", "outside"] },
    children: { control: false },
  },
};
export default meta;

// An app's own scrolling panel, with no padding, so its content sits flush
// with the edge it clips at.
const panel: CSSProperties = {
  overflow: "auto",
  maxHeight: 200,
  width: 280,
  border: "1px solid var(--ezui-color-neutral-200)",
  borderRadius: 8,
  background: "var(--ezui-color-neutral-000)",
};

const stack: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
};

function Labeled({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={stack}>
      <Text variant="subtitle2">{title}</Text>
      {children}
    </div>
  );
}

function PanelContent() {
  return (
    <div style={{ ...stack, gap: 12 }}>
      <TextField label="Reference" placeholder="PO-1042" />
      <Button isBlock>Buy label</Button>
      {/* Too small to draw the ring inside, these keep it outside, so they
          get room for it. */}
      <div style={{ ...stack, gap: 12, padding: "0 8px" }}>
        <Checkbox>Insure this shipment</Checkbox>
        <Toggle>Signature on delivery</Toggle>
      </div>
      <Link href="#">View rate details</Link>
      <Button variant="outlined" isBlock>
        Save as draft
      </Button>
    </div>
  );
}

/**
 * Tab into each panel. Without a scope, the panel cuts off the rings of
 * anything flush with its edge. Inside a scope, they're drawn within.
 */
export const Default: Story = {
  render: (args: FocusRingScopeProps) => (
    <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
      <Labeled title="Without FocusRingScope">
        <div style={panel}>
          <PanelContent />
        </div>
      </Labeled>
      <Labeled title="With FocusRingScope">
        <div style={panel}>
          <FocusRingScope {...args}>
            <PanelContent />
          </FocusRingScope>
        </div>
      </Labeled>
    </div>
  ),
};

const rows = ["Warehouse A", "Warehouse B", "Returns center", "Main office"];
const longRows = [
  ...rows,
  "Overflow storage",
  "Partner depot",
  "Pickup point",
  "Seasonal annex",
];

function Row({ children }: { children: ReactNode }) {
  return (
    <UnstyledButton className={styles.row}>
      <Text>{children}</Text>
      <Icon symbol={ChevronRightIcon} size="sm" />
    </UnstyledButton>
  );
}

/**
 * A list of full-width rows in a scrolling sidebar. Each row spans the
 * panel's width, so an outside ring would be cut off on every side.
 */
export const EdgeToEdgeList: Story = {
  render: (args: FocusRingScopeProps) => (
    <div style={{ ...panel, maxHeight: 180 }}>
      <FocusRingScope {...args}>
        {longRows.map((row) => (
          <Row key={row}>{row}</Row>
        ))}
      </FocusRingScope>
    </div>
  ),
};

/**
 * A toolbar that scrolls sideways. Its buttons touch the strip's top and
 * bottom edges.
 */
export const ScrollingToolbar: Story = {
  render: (args: FocusRingScopeProps) => (
    <div
      style={{
        ...panel,
        width: 320,
        maxHeight: "none",
        overflowY: "hidden",
        whiteSpace: "nowrap",
      }}
    >
      <FocusRingScope {...args}>
        <div style={{ display: "inline-flex", gap: 4 }}>
          <Button size="sm" iconAtStart={AddIcon}>
            New shipment
          </Button>
          <IconButton icon={EditIcon} accessibilityLabel="Edit" size="sm" />
          <IconButton icon={DeleteIcon} accessibilityLabel="Delete" size="sm" />
          <Button size="sm" variant="outlined">
            Export
          </Button>
          <Button size="sm" variant="outlined">
            Print labels
          </Button>
          <Button size="sm" variant="outlined">
            Archive
          </Button>
        </div>
      </FocusRingScope>
    </div>
  ),
};

/**
 * A nested `placement="outside"` scope restores the default ring for a
 * region that has room for it, here a padded footer inside the panel.
 */
export const NestedOutside: Story = {
  render: () => (
    <div style={{ ...panel, maxHeight: 260 }}>
      <FocusRingScope>
        {rows.map((row) => (
          <Row key={row}>{row}</Row>
        ))}
        <FocusRingScope placement="outside">
          <div style={{ display: "flex", gap: 8, padding: 16 }}>
            <Button size="sm">Add location</Button>
            <Button size="sm" variant="outlined">
              Manage
            </Button>
          </div>
        </FocusRingScope>
      </FocusRingScope>
    </div>
  ),
};
