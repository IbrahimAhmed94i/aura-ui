import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";

const meta = {
  title: "Foundations/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: {
    children: "On track",
  },
  argTypes: {
    tone: {
      control: "select",
      options: ["success", "warning", "danger", "neutral"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  args: { tone: "success" },
};

export const Warning: Story = {
  args: { tone: "warning", children: "Delayed" },
};
