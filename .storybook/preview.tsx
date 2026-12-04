import type { Preview } from "@storybook/react-vite";
import React, { useLayoutEffect } from "react";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import "./preview.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Tema",
      toolbar: {
        title: "Tema",
        icon: "contrast",
        items: [
          { value: "light", title: "Chiaro" },
          { value: "dark", title: "Scuro" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  tags: ["autodocs"],
  decorators: [
    (Story, { globals }) => {
      useLayoutEffect(() => {
        document.documentElement.dataset.theme = globals.theme;
      }, [globals.theme]);
      return <Story />;
    },
  ],
  parameters: {
    // Le violazioni axe fanno fallire i test delle storie.
    a11y: { test: "error" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
