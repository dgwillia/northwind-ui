import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextField } from '@northwind/ui';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Site name', defaultValue: 'Rotterdam terminal' },
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithError: Story = {
  args: { label: 'Email', type: 'email', defaultValue: 'dan@', error: true, helperText: 'Enter a full email address, like name@example.com.' },
};

export const WithHelperText: Story = { args: { helperText: 'As shown on the permit.' } };

export const Required: Story = { args: { required: true } };

export const WithValue: Story = {};

export const EmptyWithPlaceholder: Story = { args: { defaultValue: undefined, placeholder: 'For example, Rotterdam terminal' } };

export const Disabled: Story = { args: { disabled: true } };

/** Filled, error and disabled side by side. */
export const FilledErrorDisabled: Story = {
  parameters: { northwind: { layout: 'row' } },
  render: () => (
    <>
      <TextField label="Site name" defaultValue="Rotterdam terminal" />
      <TextField label="Email" type="email" defaultValue="dan@" error helperText="Enter a full email address, like name@example.com." />
      <TextField label="Site ID" defaultValue="NL-ROT-01" disabled />
    </>
  ),
};
