import type { Meta, StoryObj } from "@storybook/react-vite";

import { JalaliCalendar } from "./JalaliCalendar";

const meta: Meta<typeof JalaliCalendar> = {
  title: "JalaliDate / JalaliCalendar",
  component: JalaliCalendar,
  args: {
    today: { year: 1405, month: 9, day: 26 },
    onSelect: () => undefined,
    onClose: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof JalaliCalendar>;

export const Empty: Story = {
  args: { value: null },
};

export const Selected: Story = {
  args: { value: { year: 1405, month: 9, day: 20 }, onClear: () => undefined },
};

export const LeapEsfand: Story = {
  args: { value: { year: 1403, month: 12, day: 30 } },
};

export const WithLimits: Story = {
  args: {
    value: null,
    min: { year: 1405, month: 9, day: 10 },
    max: { year: 1405, month: 9, day: 28 },
  },
};
