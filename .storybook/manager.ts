import { addons } from "storybook/manager-api";
import { theme } from "./theme";

addons.setConfig({
  layout: {
    panelPosition: "bottom",
  },
  theme,
});
