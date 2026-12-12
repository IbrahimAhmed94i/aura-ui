import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "./card";

const meta = {
  title: "Layout/Card",
  component: Card,
  tags: ["autodocs"],
  args: {
    children: "Use cards to group related dashboard content.",
    className: "max-w-md p-5 text-sm text-ink",
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
