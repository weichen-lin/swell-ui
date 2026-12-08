import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { NumberField, type NumberFieldProps } from '../src/components/number-field'

const sizes = ['sm', 'md', 'lg'] as const

// Stories use the visible-label form: Storybook's arg inference collapses the label/aria-label union
type StoryArgs = Extract<NumberFieldProps, { label: string }>

const meta = {
  title: 'UI/NumberField',
  component: NumberField,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="max-w-xs rounded-xl bg-bg p-6">
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Duration',
    size: 'md',
    step: 1,
    stepper: false,
    required: false,
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    label: { control: 'text' },
    helperText: { control: 'text' },
    error: { control: 'text' },
    size: { control: 'radio', options: sizes },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    stepper: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    placeholder: { control: 'text' },
    className: { control: 'text' },
    inputClassName: { control: 'text' },
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<Meta<StoryArgs>>

export const Playground: Story = {
  args: { defaultValue: 15, min: 0, max: 120, end: 'min', helperText: 'Between 0 and 120' },
}

export const Stepper: Story = { args: { stepper: true, defaultValue: 5, min: 0, max: 10 } }

export const Empty: Story = { args: { placeholder: 'Minutes', stepper: true } }

export const Decimal: Story = {
  args: { label: 'Rate', step: 0.25, defaultValue: 1.5, min: 0, stepper: true, end: '%' },
}

export const Negative: Story = { args: { label: 'Offset', defaultValue: -3, stepper: true } }

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {sizes.map((size) => (
        <NumberField key={size} {...args} size={size} label={size} stepper defaultValue={10} />
      ))}
    </div>
  ),
}

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <NumberField {...args} label="Error" defaultValue={99} error="Must be at most 60" stepper />
      <NumberField {...args} label="Disabled" defaultValue={5} disabled stepper />
      <NumberField {...args} label="Read only" defaultValue={5} readOnly stepper />
      <NumberField {...args} label="Required" required />
    </div>
  ),
}

function ControlledExample(args: StoryArgs) {
  const [value, setValue] = useState<number | null>(30)
  return (
    <div className="flex flex-col gap-3">
      <NumberField {...args} value={value} onValueChange={setValue} min={0} max={60} stepper />
      <p className="m-0 text-sm text-fg-muted">Value: {String(value)}</p>
    </div>
  )
}

export const Controlled: Story = {
  render: (args) => <ControlledExample {...args} />,
}

export const InForm: Story = {
  render: (args) => (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        alert(`minutes = ${new FormData(e.currentTarget).get('minutes') as string}`)
      }}
    >
      <NumberField {...args} name="minutes" defaultValue={10} min={0} max={60} />
      <button type="submit">Submit</button>
    </form>
  ),
}
