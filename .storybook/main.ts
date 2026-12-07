import { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

const config: StorybookConfig = {
  addons: [
    "@storybook/addon-a11y",
    {
      name: "@storybook/addon-docs",
      options: {
        // Storybook's MDX pipeline is plain CommonMark, so GitHub-flavored
        // syntax—tables above all—renders as literal pipes on the page. Every
        // other Markdown surface we write (specs, READMEs, PR bodies) is GFM,
        // so docs authors reasonably expect tables to work here too.
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],

  docs: {},

  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  staticDirs: ["./public"],

  stories: [
    "../easy-ui-react/src/**/*.mdx",
    "../easy-ui-react/src/**/*.stories.tsx",
  ],

  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      css: {
        preprocessorOptions: {
          scss: {
            silenceDeprecations: ["legacy-js-api"],
          },
        },
      },
    });
  },

  // Component docs come from Storybook 11's server-side docgen, which reads
  // props with the TypeScript API and replaces the builder-side
  // react-docgen-typescript setup (and its tsconfigPath workaround) we used on
  // Storybook 10.

  storySorts: [
    {
      order: [
        "Getting Started",
        "Changelog",
        "Contributing",
        "Browser Support",
        "Foundations",
        ["Design Tokens", "Typography", "Colors", "Icons"],
        "Primitives",
        "Components",
      ],
    },
  ],
};

export default config;
