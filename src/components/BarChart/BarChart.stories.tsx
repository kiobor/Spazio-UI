import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart } from "./BarChart";

const meta: Meta<typeof BarChart> = {
  title: "Components/BarChart",
  component: BarChart,
};

export default meta;
type Story = StoryObj<typeof BarChart>;

export const Default: Story = {
  args: {
    title: "Sample visits per day",
    summary: "Friday had the most visits, more than twice as many as Monday.",
    categoryLabel: "Day",
    valueLabel: "Visits",
    data: [
      { label: "Monday", value: 40 },
      { label: "Wednesday", value: 62 },
      { label: "Friday", value: 95 },
    ],
  },
};
