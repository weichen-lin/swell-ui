import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../src/components/toggle-group'
import { Settings } from './_helpers/story-icons'

const sizes = ['sm', 'md', 'lg'] as const

const meta = {
  title: 'UI/ToggleGroup',
  component: ToggleGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'A row of connected buttons, each `aria-pressed`, in a `role="group"`. `type="single"`',
          'for one choice (view switch, presets; `required` keeps one always pressed),',
          '`type="multiple"` for independent flags. One Tab stop; arrows, Home and End move focus',
          '(Left/Right mirrored in RTL, Up/Down when vertical), Space and Enter press. Heights',
          'match Input and Select. Extra props go to the root `<div>`.',
        ].join(' '),
      },
    },
  },
  args: {
    type: 'single',
    'aria-label': 'Layout',
    size: 'md',
    orientation: 'horizontal',
    disabled: false,
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['single', 'multiple'] },
    size: { control: 'inline-radio', options: sizes },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    className: { control: 'text' },
  },
} satisfies Meta<typeof ToggleGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: (args) => (
    <ToggleGroup {...(args as ComponentProps<typeof ToggleGroup>)}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
    </ToggleGroup>
  ),
}

/** Same heights as Input and Select: 34 / 38 / 42px. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {sizes.map((size) => (
        <ToggleGroup key={size} type="single" size={size} aria-label={size} defaultValue="b">
          <ToggleGroupItem value="a">First</ToggleGroupItem>
          <ToggleGroupItem value="b">Second</ToggleGroupItem>
          <ToggleGroupItem value="c">Third</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  ),
}

function PresetsDemo() {
  const [value, setValue] = useState<string | null>('25')
  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup
        type="single"
        required
        aria-label="Focus timer preset"
        value={value}
        onValueChange={setValue}
      >
        <ToggleGroupItem value="25">25 + 5</ToggleGroupItem>
        <ToggleGroupItem value="50">50 + 10</ToggleGroupItem>
        <ToggleGroupItem value="custom">Custom</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-fg-muted">Selected: {value}</p>
    </div>
  )
}

/** `required`: pressing the pressed item does nothing, so a preset is always chosen. */
export const Presets: Story = { render: () => <PresetsDemo /> }

function MultipleDemo() {
  const [value, setValue] = useState<string[]>(['bold'])
  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup type="multiple" aria-label="Formatting" value={value} onValueChange={setValue}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-fg-muted">Pressed: {value.join(', ') || 'none'}</p>
    </div>
  )
}

export const Multiple: Story = { render: () => <MultipleDemo /> }

export const Icons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <ToggleGroup type="single" aria-label="Icon and label" defaultValue="a" required>
        <ToggleGroupItem value="a" iconLeft={<Settings />}>
          Settings
        </ToggleGroupItem>
        <ToggleGroupItem value="b" iconRight={<Settings />}>
          Options
        </ToggleGroupItem>
      </ToggleGroup>
      {sizes.map((size) => (
        <ToggleGroup key={size} type="multiple" size={size} aria-label={`Icon only ${size}`}>
          <ToggleGroupItem value="a" icon={<Settings />} aria-label="Settings" />
          <ToggleGroupItem value="b" icon={<Settings />} aria-label="Preferences" />
        </ToggleGroup>
      ))}
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup type="single" aria-label="One item disabled" defaultValue="a">
        <ToggleGroupItem value="a">Free</ToggleGroupItem>
        <ToggleGroupItem value="b">Team</ToggleGroupItem>
        <ToggleGroupItem value="c" disabled>
          Enterprise
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" aria-label="Group disabled" defaultValue="a" disabled>
        <ToggleGroupItem value="a">Free</ToggleGroupItem>
        <ToggleGroupItem value="b">Team</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <ToggleGroup type="multiple" orientation="vertical" aria-label="Notify me about">
      <ToggleGroupItem value="mentions">Mentions</ToggleGroupItem>
      <ToggleGroupItem value="replies">Replies</ToggleGroupItem>
      <ToggleGroupItem value="releases">Releases</ToggleGroupItem>
    </ToggleGroup>
  ),
}

export const Rtl: Story = {
  render: () => (
    <ToggleGroup type="single" dir="rtl" aria-label="RTL" defaultValue="b" required>
      <ToggleGroupItem value="a">One</ToggleGroupItem>
      <ToggleGroupItem value="b">Two</ToggleGroupItem>
      <ToggleGroupItem value="c">Three</ToggleGroupItem>
    </ToggleGroup>
  ),
}
