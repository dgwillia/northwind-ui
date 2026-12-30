import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorSchemeSwitch } from '@northwind/ui';

const meta = {
  title: 'Components/ColorSchemeSwitch',
  component: ColorSchemeSwitch,
} satisfies Meta<typeof ColorSchemeSwitch>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  // Known gap (GAPS.md): unselected options are 4.47:1 against the 4.5:1 minimum. Warns until a design decision.
  parameters: { a11y: { test: 'todo' } },
};
