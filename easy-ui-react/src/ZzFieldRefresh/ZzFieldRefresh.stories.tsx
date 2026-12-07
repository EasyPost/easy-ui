// PROTOTYPE ONLY: a static sheet for comparing field styles before and after
// the Field refresh. `data-proto-hover` / `data-proto-focus` force states so
// every cell can render at once; `--proto-focus-*` swap focus treatments.
import { Meta, StoryObj } from "@storybook/react-vite";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import React, { CSSProperties, ReactNode } from "react";
import { Button } from "../Button";
import { Select } from "../Select";
import { TextField } from "../TextField";

const meta: Meta = {
  title: "Prototype/Field refresh",
  parameters: { layout: "fullscreen" },
};
export default meta;

const CELL = 240;

const page: CSSProperties = {
  padding: 32,
  background: "#fff",
  fontFamily: "Poppins, sans-serif",
  width: "max-content",
};
const h2: CSSProperties = {
  font: "500 18px/1.3 Poppins, sans-serif",
  color: "#061340",
  margin: "0 0 16px",
};
const colHead: CSSProperties = {
  font: "500 12px/1.4 Poppins, sans-serif",
  color: "#47547F",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  marginBottom: 10,
};
const rowHead: CSSProperties = {
  ...colHead,
  width: 150,
  flex: "none",
  paddingTop: 28,
  textTransform: "none",
  letterSpacing: 0,
  font: "500 13px/1.4 Poppins, sans-serif",
  color: "#061340",
};

function Cell({
  title,
  state,
  children,
  width = CELL,
}: {
  title?: string;
  state?: "hover" | "focus";
  children: ReactNode;
  width?: number;
}) {
  return (
    <div style={{ width, flex: "none" }}>
      {title && <div style={colHead}>{title}</div>}
      <div
        data-proto-hover={state === "hover" ? "" : undefined}
        data-proto-focus={state === "focus" ? "" : undefined}
      >
        {children}
      </div>
    </div>
  );
}

function Field(props: Partial<React.ComponentProps<typeof TextField>>) {
  return (
    <TextField
      label="Label"
      placeholder="Placeholder"
      iconAtStart={SearchIcon}
      helperText="Helper text"
      {...props}
    />
  );
}

function SelectDemo(props: Partial<React.ComponentProps<typeof Select>>) {
  return (
    <Select label="Carrier" placeholder="Select" {...props}>
      <Select.Option key="usps">USPS</Select.Option>
      <Select.Option key="ups">UPS</Select.Option>
    </Select>
  );
}

const row: CSSProperties = { display: "flex", gap: 24, marginBottom: 28 };

function States() {
  return (
    <section style={{ marginBottom: 40 }}>
      <h2 style={h2}>States</h2>
      <div style={row}>
        <Cell title="Rest">
          <Field />
        </Cell>
        <Cell title="Filled">
          <Field defaultValue="1Z999AA10123456784" />
        </Cell>
        <Cell title="Hover" state="hover">
          <Field defaultValue="1Z999AA10123456784" />
        </Cell>
        <Cell title="Focus" state="focus">
          <Field defaultValue="1Z999AA10123456784" />
        </Cell>
      </div>
      <div style={row}>
        <Cell title="Error">
          <Field
            defaultValue="1Z999"
            validationState="invalid"
            errorText="Enter a valid tracking code"
          />
        </Cell>
        <Cell title="Error + focus" state="focus">
          <Field
            defaultValue="1Z999"
            validationState="invalid"
            errorText="Enter a valid tracking code"
          />
        </Cell>
        <Cell title="Disabled">
          <Field defaultValue="1Z999AA10123456784" isDisabled />
        </Cell>
        <Cell title="Emphasized label">
          <Field isLabelEmphasized />
        </Cell>
      </div>
    </section>
  );
}

function Sizes() {
  return (
    <section style={{ marginBottom: 40 }}>
      <h2 style={h2}>Sizes, next to buttons</h2>
      {(["sm", "md"] as const).map((size) => (
        <div
          key={size}
          style={{ ...row, alignItems: "flex-end", marginBottom: 20 }}
        >
          <div style={{ ...rowHead, paddingTop: 0, alignSelf: "center" }}>
            {size === "sm" ? "Small" : "Default"}
          </div>
          <Cell width={200}>
            <SelectDemo size={size} defaultSelectedKey="usps" />
          </Cell>
          <Cell width={260}>
            <Field size={size} helperText={undefined} label="Search" />
          </Cell>
          <Button size={size}>Apply</Button>
          <Button size={size} variant="outlined">
            Reset
          </Button>
        </div>
      ))}
      <div style={{ ...row, alignItems: "flex-end" }}>
        <div style={{ ...rowHead, paddingTop: 0, alignSelf: "center" }}>
          Large
        </div>
        <Cell width={200}>
          <SelectDemo size="lg" defaultSelectedKey="usps" />
        </Cell>
        <Cell width={260}>
          <Field size="lg" helperText={undefined} label="Search" />
        </Cell>
      </div>
    </section>
  );
}

export const Sheet: StoryObj = {
  render: () => (
    <div style={page} data-testid="sheet">
      <States />
      <Sizes />
    </div>
  ),
};

type FocusOption = {
  name: string;
  note: string;
  vars: Record<string, string>;
};

const FOCUS_OPTIONS: FocusOption[] = [
  {
    name: "Current",
    note: "neutral.500 border + 3px navy halo at 25%",
    vars: {
      "--proto-focus-border": "#7086B2",
      "--proto-focus-shadow": "0 0 0 3px rgba(1, 70, 130, 0.25)",
      "--proto-focus-shadow-error": "0 0 0 3px rgba(1, 70, 130, 0.25)",
    },
  },
  {
    name: "A · Soft halo",
    note: "primary.400 border + 3px primary.500 halo at 12%; error tints red",
    vars: {
      "--proto-focus-border": "#4571FF",
      "--proto-focus-shadow": "0 0 0 3px rgba(22, 77, 255, 0.12)",
      "--proto-focus-shadow-error": "0 0 0 3px rgba(188, 69, 67, 0.12)",
    },
  },
  {
    name: "B · Inset accent",
    note: "primary.500 border thickened to 2px inward, no outer halo",
    vars: {
      "--proto-focus-border": "#164DFF",
      "--proto-focus-shadow": "inset 0 0 0 1px #164DFF",
      "--proto-focus-shadow-error": "inset 0 0 0 1px #BC4543",
    },
  },
  {
    name: "C · Neutral",
    note: "neutral.800 border (Figma spec) + faint 3px neutral halo at 8%",
    vars: {
      "--proto-focus-border": "#1C222D",
      "--proto-focus-shadow": "0 0 0 3px rgba(28, 34, 45, 0.08)",
      "--proto-focus-shadow-error": "0 0 0 3px rgba(188, 69, 67, 0.1)",
    },
  },
];

export const FocusOptions: StoryObj = {
  render: () => (
    <div style={page} data-testid="sheet">
      <h2 style={h2}>Focus options</h2>
      {FOCUS_OPTIONS.map((option) => (
        <div
          key={option.name}
          style={{ ...row, ...(option.vars as CSSProperties) }}
        >
          <div style={rowHead}>
            {option.name}
            <div
              style={{
                font: "400 11px/1.4 Poppins, sans-serif",
                color: "#47547F",
                marginTop: 4,
              }}
            >
              {option.note}
            </div>
          </div>
          <Cell state="focus">
            <Field defaultValue="1Z999AA10123456784" />
          </Cell>
          <Cell state="focus">
            <Field
              defaultValue="1Z999"
              validationState="invalid"
              errorText="Enter a valid tracking code"
            />
          </Cell>
          <Cell state="focus" width={200}>
            <SelectDemo defaultSelectedKey="usps" />
          </Cell>
          <Cell state="focus" width={200}>
            <Field size="sm" helperText={undefined} label="Small" />
          </Cell>
        </div>
      ))}
    </div>
  ),
};
