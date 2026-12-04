import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Components/Pagination",
  component: Pagination,
  args: { page: 1, pageCount: 5 },
  render: function Render(args) {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {};
export const LongRangeStart: Story = { args: { pageCount: 20 } };
export const LongRangeMiddle: Story = { args: { page: 10, pageCount: 20 } };
export const LastPage: Story = { args: { page: 20, pageCount: 20 } };
export const SinglePage: Story = { args: { pageCount: 1 } };
export const LargeNumbers: Story = { args: { page: 5000, pageCount: 9999 } };
