import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "./Skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Components/Skeleton",
  component: Skeleton,
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {};
export const Circle: Story = { args: { className: "h-12 w-12 rounded-full" } };
export const LoadingCard: Story = {
  render: () => (
    <div aria-busy="true" className="flex w-full max-w-sm items-center gap-3">
      <span className="sr-only">Loading profile</span>
      <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton />
        <Skeleton className="w-2/3" />
      </div>
    </div>
  ),
};
