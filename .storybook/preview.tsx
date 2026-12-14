import { definePreview } from "@storybook/nextjs-vite";
import "../src/app/globals.css";

export default definePreview({
  addons: [],
  parameters: {
    nextjs: { appDirectory: true },
    layout: "padded",
  },
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: { title: "Theme", icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    (Story, { globals }) => {
      const dark = globals.theme === "dark";
      document.documentElement.classList.toggle("dark", dark);
      return (
        <div className="bg-background text-foreground p-4 font-sans">
          <Story />
        </div>
      );
    },
  ],
});
