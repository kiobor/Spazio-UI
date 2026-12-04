import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { StreamingText } from "./StreamingText";

const meta: Meta<typeof StreamingText> = {
  title: "AI patterns/StreamingText",
  component: StreamingText,
  args: {
    text: "This is a sample response that is still being",
    streaming: true,
    onStop: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof StreamingText>;

export const Streaming: Story = {};
export const Complete: Story = {
  args: { text: "This is a complete sample response.", streaming: false },
};

export const Interactive: Story = {
  render: function Render(args) {
    const [streaming, setStreaming] = useState(true);
    return <StreamingText {...args} streaming={streaming} onStop={() => setStreaming(false)} />;
  },
};
