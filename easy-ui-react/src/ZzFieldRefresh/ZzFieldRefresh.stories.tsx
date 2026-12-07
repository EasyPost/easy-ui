// PROTOTYPE ONLY: a static sheet comparing field styles before and after the
// Field refresh. "Before" renders `ZzBefore*` copies of main's components.
// `data-proto-hover` / `data-proto-focus` force states so every cell can
// render at once; `--proto-focus-*` swap focus treatments.
import { Meta, StoryObj } from "@storybook/react-vite";
import SearchIcon from "@easypost/easy-ui-icons/Search";
import React, { CSSProperties, ReactNode } from "react";
import { Button } from "../Button";
import { Select } from "../Select";
import { TextField } from "../TextField";
import { Select as BeforeSelect } from "../ZzBeforeSelect";
import { TextField as BeforeTextField } from "../ZzBeforeTextField";

const meta: Meta = {
  title: "Prototype/Field refresh",
  parameters: { layout: "fullscreen" },
};
export default meta;

type Kit = {
  TextField: typeof TextField;
  Select: typeof Select;
};
const BEFORE: Kit = {
  TextField: BeforeTextField as typeof TextField,
  Select: BeforeSelect as typeof Select,
};
const AFTER: Kit = { TextField, Select };
const KitContext = React.createContext<Kit>(AFTER);

const CELL = 220;

const page: CSSProperties = {
  padding: 32,
  background: "#F1F1F1",
  fontFamily: "Poppins, sans-serif",
  width: "max-content",
};
const panel: CSSProperties = {
  background: "#fff",
  borderRadius: 12,
  padding: 24,
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
};
const h1: CSSProperties = {
  font: "600 22px/1.3 Poppins, sans-serif",
  color: "#061340",
  margin: "0 0 20px",
};
const h2: CSSProperties = {
  font: "500 17px/1.3 Poppins, sans-serif",
  color: "#061340",
  margin: "0 0 16px",
};
const panelHead: CSSProperties = {
  font: "600 13px/1.3 Poppins, sans-serif",
  color: "#061340",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  margin: "0 0 20px",
};
const colHead: CSSProperties = {
  font: "500 11px/1.4 Poppins, sans-serif",
  color: "#47547F",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  marginBottom: 10,
};
const rowHead: CSSProperties = {
  width: 150,
  flex: "none",
  paddingTop: 28,
  font: "500 13px/1.4 Poppins, sans-serif",
  color: "#061340",
};
const note: CSSProperties = {
  font: "400 11px/1.4 Poppins, sans-serif",
  color: "#47547F",
  marginTop: 4,
};
const row: CSSProperties = { display: "flex", gap: 20, marginBottom: 28 };

// Outlines each label's clickable box so the hit-area fix is visible.
const labelHitAreaCss = `
  [data-proto-show-label] label {
    outline: 1px dashed #FB5C59;
    outline-offset: 1px;
    background: rgba(251, 92, 89, 0.06);
  }
`;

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
  const { TextField } = React.useContext(KitContext);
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

function SelectDemo(props: { size?: "sm" | "md" | "lg" }) {
  const { Select } = React.useContext(KitContext);
  return (
    <Select
      label="Carrier"
      placeholder="Select"
      defaultSelectedKey="usps"
      {...props}
    >
      <Select.Option key="usps">USPS</Select.Option>
      <Select.Option key="ups">UPS</Select.Option>
    </Select>
  );
}

function States() {
  const filled = "1Z999AA10123456784";
  const error = {
    defaultValue: "1Z999",
    validationState: "invalid" as const,
    errorText: "Enter a valid tracking code",
  };
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={h2}>States</h2>
      <div style={row}>
        <Cell title="Rest">
          <Field />
        </Cell>
        <Cell title="Hover" state="hover">
          <Field defaultValue={filled} />
        </Cell>
        <Cell title="Focus" state="focus">
          <Field defaultValue={filled} />
        </Cell>
      </div>
      <div style={row}>
        <Cell title="Error">
          <Field {...error} />
        </Cell>
        <Cell title="Error + focus" state="focus">
          <Field {...error} />
        </Cell>
        <Cell title="Disabled">
          <Field defaultValue={filled} isDisabled />
        </Cell>
      </div>
    </section>
  );
}

function LabelHitArea() {
  return (
    <section style={{ marginBottom: 32 }} data-proto-show-label="">
      <h2 style={h2}>Label click area</h2>
      <div style={row}>
        <Cell title="Text field" width={CELL * 1.5}>
          <Field helperText={undefined} />
        </Cell>
        <Cell title="Select" width={CELL}>
          <SelectDemo />
        </Cell>
      </div>
    </section>
  );
}

function Sizes() {
  return (
    <section>
      <h2 style={h2}>Sizes, next to buttons</h2>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div
          key={size}
          style={{ ...row, alignItems: "flex-end", marginBottom: 20 }}
        >
          <Cell width={170}>
            <SelectDemo size={size} />
          </Cell>
          <Cell width={220}>
            <Field size={size} helperText={undefined} label="Search" />
          </Cell>
          {size !== "lg" && (
            <>
              <Button size={size}>Apply</Button>
              <Button size={size} variant="outlined">
                Reset
              </Button>
            </>
          )}
        </div>
      ))}
    </section>
  );
}

function SidePanel({ kit, title }: { kit: Kit; title: string }) {
  return (
    <KitContext.Provider value={kit}>
      <div style={panel}>
        <div style={panelHead}>{title}</div>
        <States />
        <LabelHitArea />
        <Sizes />
      </div>
    </KitContext.Provider>
  );
}

export const BeforeAfter: StoryObj = {
  render: () => (
    <div style={page} data-testid="sheet">
      <style>{labelHitAreaCss}</style>
      <h1 style={h1}>Field refresh: before / after</h1>
      <div style={{ display: "flex", gap: 24 }}>
        <SidePanel kit={BEFORE} title="Before (main)" />
        <SidePanel kit={AFTER} title="After" />
      </div>
    </div>
  ),
};

type FocusOption = {
  name: string;
  note: string;
  kit: Kit;
  vars?: Record<string, string>;
};

const FOCUS_OPTIONS: FocusOption[] = [
  {
    name: "Before (main)",
    note: "neutral.500 border + 3px navy halo at 25%",
    kit: BEFORE,
  },
  {
    name: "A · Soft halo",
    note: "primary.400 border + 3px primary.500 halo at 12%",
    kit: AFTER,
    vars: {
      "--proto-focus-border": "#4571FF",
      "--proto-focus-shadow": "0 0 0 3px rgba(22, 77, 255, 0.12)",
      "--proto-focus-shadow-error": "0 0 0 3px rgba(188, 69, 67, 0.12)",
    },
  },
  {
    name: "A2 · Softer (after)",
    note: "primary.400 border + 3px primary.500 halo at 8%",
    kit: AFTER,
  },
  {
    name: "B · Inset accent",
    note: "primary.500 border thickened to 2px inward, no outer halo",
    kit: AFTER,
    vars: {
      "--proto-focus-border": "#164DFF",
      "--proto-focus-shadow": "inset 0 0 0 1px #164DFF",
      "--proto-focus-shadow-error": "inset 0 0 0 1px #BC4543",
    },
  },
  {
    name: "C · Neutral",
    note: "neutral.800 border (Figma spec) + 3px neutral halo at 8%",
    kit: AFTER,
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
      <h1 style={h1}>Focus options</h1>
      <div style={panel}>
        {FOCUS_OPTIONS.map((option) => (
          <KitContext.Provider key={option.name} value={option.kit}>
            <div style={{ ...row, ...(option.vars as CSSProperties) }}>
              <div style={rowHead}>
                {option.name}
                <div style={note}>{option.note}</div>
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
              <Cell state="focus" width={180}>
                <SelectDemo />
              </Cell>
              <Cell state="focus" width={180}>
                <Field size="sm" helperText={undefined} label="Small" />
              </Cell>
            </div>
          </KitContext.Provider>
        ))}
      </div>
    </div>
  ),
};
