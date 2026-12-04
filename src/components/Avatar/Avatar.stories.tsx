import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Components/Avatar",
  component: Avatar,
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

// Immagine di esempio in linea: le storie non dipendono da servizi esterni.
const sample = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#a94626"/><circle cx="20" cy="16" r="7" fill="#faf6f2"/><path d="M6 40a14 12 0 0 1 28 0z" fill="#faf6f2"/></svg>',
)}`;

export const WithImage: Story = {
  args: { src: sample, alt: "User avatar", size: "md" },
};

export const WithFallback: Story = {
  args: { alt: "John Doe", fallback: "JD", size: "md" },
};

export const Small: Story = {
  args: { alt: "Small", fallback: "SM", size: "sm" },
};

export const Large: Story = {
  args: { alt: "Large", fallback: "LG", size: "lg" },
};
