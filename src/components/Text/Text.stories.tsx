import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Text, theme } from '@northwind/ui';

const meta = {
  title: 'Components/Text',
  component: Text,
  args: { children: 'Throughput is 4% above plan for the week.', variant: 'body2', color: 'primary' },
} satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Every text style. */
export const AllVariants: Story = {
  parameters: { northwind: { layout: 'column' } },
  render: () => (
    <>
      <Text variant="h4" as="p">h4 · 32px</Text>
      <Text variant="h5" as="p">h5 · 24px</Text>
      <Text variant="h6" as="p">h6 · 20px · card titles</Text>
      <Text variant="subtitle1">subtitle1 · 16px</Text>
      <Text variant="subtitle2">subtitle2 · 14px medium</Text>
      <Text variant="body1">body1 · 16px</Text>
      <Text variant="body2">body2 · 14px · default</Text>
      <Text variant="caption">caption · 12px</Text>
      <Text variant="overline">overline · 12px</Text>
    </>
  ),
};

/** A page title: the h5 style on an h1 element, so size and document structure can differ. */
export const PageTitleAsH1: Story = { args: { variant: 'h5', as: 'h1', children: 'Sites' } };

export const SecondaryColour: Story = { args: { color: 'secondary', children: 'Updated today, 08:12' } };

export const Body: Story = {};

export const Truncated: Story = { args: { truncate: true, children: 'A very long site name that will not fit on one line in a narrow column of a dense table' } };

// Regression test, hidden from agents. MUI 9 silently ignores colour names it doesn't know (such as the MUI 5
// 'text.secondary'), so every Text colour once rendered as primary and nothing caught it. This renders each
// colour role and checks the colour the browser actually computed against the theme.
const ROLES = ['primary', 'secondary', 'disabled', 'error', 'warning', 'success', 'info'] as const;
const rgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};
const light = theme.palette; // The light scheme, which the story tests run in.
const expected: Record<(typeof ROLES)[number], string> = {
  primary: light.text.primary,
  secondary: light.text.secondary,
  disabled: light.text.disabled,
  error: light.error.main,
  warning: light.warning.main,
  success: light.success.main,
  info: light.info.main,
};

export const ColourRolesMatchTheme: Story = {
  tags: ['!manifest', '!autodocs'],
  // The disabled sample is low contrast on purpose; this story tests colour, not contrast.
  parameters: { northwind: { layout: 'column' }, a11y: { test: 'off' } },
  render: () => (
    <>
      {ROLES.map(role => (
        <Text key={role} color={role}>{role}</Text>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const role of ROLES) {
      const colour = getComputedStyle(canvas.getByText(role)).color;
      await expect(colour, `Text color="${role}"`).toBe(rgb(expected[role]));
    }
  },
};
