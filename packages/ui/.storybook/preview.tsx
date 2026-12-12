import type { Preview } from "@storybook/react";
import { DirectionProvider } from "@radix-ui/react-direction";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-arabic";
import "../src/styles/index.css";

const preview: Preview = {
  globalTypes: {
    direction: {
      description: "Text direction",
      toolbar: {
        title: "Direction",
        icon: "globe",
        items: ["ltr", "rtl"],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const direction = context.globals.direction === "rtl" ? "rtl" : "ltr";
      return (
        <DirectionProvider dir={direction}>
          <div
            dir={direction}
            data-theme={context.globals.theme === "dark" ? "dark" : "light"}
          >
            <Story />
          </div>
        </DirectionProvider>
      );
    },
  ],
  initialGlobals: {
    direction: "ltr",
    theme: "light",
  },
};

export default preview;
