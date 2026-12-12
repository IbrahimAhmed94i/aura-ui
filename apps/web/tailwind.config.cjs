const uiConfig = require("../../packages/ui/tailwind.config.cjs");

module.exports = {
  ...uiConfig,
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
};
