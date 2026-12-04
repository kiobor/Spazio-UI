import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ApprovalGate, type ApprovalState } from "./ApprovalGate";

const meta: Meta<typeof ApprovalGate> = {
  title: "AI patterns/ApprovalGate",
  component: ApprovalGate,
  args: {
    title: "Delete sample records",
    description: "Three records in the sample workspace will be permanently deleted.",
    preview: (
      <ul className="list-disc pl-5 font-mono">
        <li>sample-record-1</li>
        <li>sample-record-2</li>
        <li>sample-record-3</li>
      </ul>
    ),
    onApprove: () => {},
    onReject: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ApprovalGate>;

export const Pending: Story = {};
export const Approved: Story = { args: { state: "approved" } };
export const Rejected: Story = { args: { state: "rejected" } };

export const Interactive: Story = {
  render: function Render(args) {
    const [state, setState] = useState<ApprovalState>("pending");
    return (
      <ApprovalGate
        {...args}
        state={state}
        onApprove={() => setState("approved")}
        onReject={() => setState("rejected")}
      />
    );
  },
};
