import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { expect, test, vi } from 'vite-plus/test'
import { ToggleGroup, ToggleGroupItem } from './toggle-group'

const pressed = (name: string) => screen.getByRole('button', { name })

test('is a named group of buttons with aria-pressed', () => {
  render(
    <ToggleGroup type="single" aria-label="View" defaultValue="list">
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
    </ToggleGroup>,
  )
  const group = screen.getByRole('group', { name: 'View' })
  expect(group).toHaveAttribute('data-slot', 'toggle-group')
  const list = pressed('List')
  expect(list).toHaveAttribute('type', 'button')
  expect(list).toHaveAttribute('data-slot', 'toggle-group-item')
  expect(list).toHaveAttribute('aria-pressed', 'true')
  expect(pressed('Grid')).toHaveAttribute('aria-pressed', 'false')
})

test('aria-labelledby names the group', () => {
  render(
    <>
      <span id="lbl">Timer preset</span>
      <ToggleGroup type="single" aria-labelledby="lbl">
        <ToggleGroupItem value="a">A</ToggleGroupItem>
      </ToggleGroup>
    </>,
  )
  expect(screen.getByRole('group', { name: 'Timer preset' })).toBeInTheDocument()
})

test('passes props and ref to the root, merges className', () => {
  const ref = createRef<HTMLDivElement>()
  render(
    <ToggleGroup
      type="single"
      aria-label="View"
      ref={ref}
      id="root"
      data-testid="x"
      className="mt-2"
    >
      <ToggleGroupItem value="a">A</ToggleGroupItem>
    </ToggleGroup>,
  )
  const group = screen.getByRole('group')
  expect(ref.current).toBe(group)
  expect(group).toHaveAttribute('id', 'root')
  expect(group).toHaveAttribute('data-testid', 'x')
  expect(group).toHaveClass('mt-2', 'inline-flex')
})

test('single, uncontrolled: pressing moves the selection and toggling off clears it', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <ToggleGroup type="single" aria-label="View" onValueChange={onValueChange}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'false')

  await user.click(pressed('A'))
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'true')
  expect(onValueChange).toHaveBeenLastCalledWith('a')

  await user.click(pressed('B'))
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'false')
  expect(pressed('B')).toHaveAttribute('aria-pressed', 'true')
  expect(onValueChange).toHaveBeenLastCalledWith('b')

  await user.click(pressed('B'))
  expect(pressed('B')).toHaveAttribute('aria-pressed', 'false')
  expect(onValueChange).toHaveBeenLastCalledWith(null)
})

test('single + required: the pressed item cannot be cleared', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <ToggleGroup
      type="single"
      aria-label="View"
      required
      defaultValue="a"
      onValueChange={onValueChange}
    >
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  await user.click(pressed('A'))
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'true')
  expect(onValueChange).not.toHaveBeenCalled()

  await user.click(pressed('B'))
  expect(onValueChange).toHaveBeenCalledWith('b')
})

test('single, controlled: follows value and only reports', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  const { rerender } = render(
    <ToggleGroup type="single" aria-label="View" value="a" onValueChange={onValueChange}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  await user.click(pressed('B'))
  expect(onValueChange).toHaveBeenCalledWith('b')
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'true')
  expect(pressed('B')).toHaveAttribute('aria-pressed', 'false')

  rerender(
    <ToggleGroup type="single" aria-label="View" value={null} onValueChange={onValueChange}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'false')
})

test('single, controlled by state: a custom preset flow', async () => {
  const user = userEvent.setup()
  function Presets() {
    const [value, setValue] = useState<string | null>('25')
    return (
      <>
        <ToggleGroup
          type="single"
          aria-label="Preset"
          required
          value={value}
          onValueChange={setValue}
        >
          <ToggleGroupItem value="25">25+5</ToggleGroupItem>
          <ToggleGroupItem value="50">50+10</ToggleGroupItem>
        </ToggleGroup>
        <output>{value}</output>
      </>
    )
  }
  render(<Presets />)
  await user.click(pressed('50+10'))
  expect(screen.getByRole('status')).toHaveTextContent('50')
  expect(pressed('50+10')).toHaveAttribute('aria-pressed', 'true')
})

test('multiple, uncontrolled: items toggle independently', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <ToggleGroup
      type="multiple"
      aria-label="Format"
      defaultValue={['bold']}
      onValueChange={onValueChange}
    >
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('Bold')).toHaveAttribute('aria-pressed', 'true')

  await user.click(pressed('Italic'))
  expect(onValueChange).toHaveBeenLastCalledWith(['bold', 'italic'])
  expect(pressed('Bold')).toHaveAttribute('aria-pressed', 'true')
  expect(pressed('Italic')).toHaveAttribute('aria-pressed', 'true')

  await user.click(pressed('Bold'))
  expect(onValueChange).toHaveBeenLastCalledWith(['italic'])
  expect(pressed('Bold')).toHaveAttribute('aria-pressed', 'false')
})

test('multiple, controlled: follows value', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <ToggleGroup
      type="multiple"
      aria-label="Format"
      value={['italic']}
      onValueChange={onValueChange}
    >
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('Italic')).toHaveAttribute('aria-pressed', 'true')
  await user.click(pressed('Bold'))
  expect(onValueChange).toHaveBeenCalledWith(['italic', 'bold'])
  expect(pressed('Bold')).toHaveAttribute('aria-pressed', 'false')
})

test('Space and Enter toggle the focused item', async () => {
  const user = userEvent.setup()
  render(
    <ToggleGroup type="multiple" aria-label="Format">
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
    </ToggleGroup>,
  )
  await user.tab()
  await user.keyboard(' ')
  expect(pressed('Bold')).toHaveAttribute('aria-pressed', 'true')
  await user.keyboard('{Enter}')
  expect(pressed('Bold')).toHaveAttribute('aria-pressed', 'false')
})

function Three({ disabledB = false }: { disabledB?: boolean }) {
  return (
    <>
      <button type="button">before</button>
      <ToggleGroup type="single" aria-label="View" defaultValue="b">
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b" disabled={disabledB}>
          B
        </ToggleGroupItem>
        <ToggleGroupItem value="c">C</ToggleGroupItem>
      </ToggleGroup>
      <button type="button">after</button>
    </>
  )
}

test('roving tabindex: one Tab stop, on the pressed item, else the first', async () => {
  const user = userEvent.setup()
  render(<Three />)
  expect(pressed('A')).toHaveAttribute('tabindex', '-1')
  expect(pressed('B')).toHaveAttribute('tabindex', '0')
  expect(pressed('C')).toHaveAttribute('tabindex', '-1')

  await user.tab()
  await user.tab()
  expect(pressed('B')).toHaveFocus()
  await user.tab()
  expect(pressed('after')).toHaveFocus()

  render(
    <ToggleGroup type="single" aria-label="None pressed">
      <ToggleGroupItem value="x">X</ToggleGroupItem>
      <ToggleGroupItem value="y">Y</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('X')).toHaveAttribute('tabindex', '0')
  expect(pressed('Y')).toHaveAttribute('tabindex', '-1')
})

test('arrows move focus without pressing, wrap, and Home/End jump', async () => {
  const user = userEvent.setup()
  render(<Three />)
  pressed('B').focus()

  await user.keyboard('{ArrowRight}')
  expect(pressed('C')).toHaveFocus()
  expect(pressed('B')).toHaveAttribute('aria-pressed', 'true')
  await user.keyboard('{ArrowRight}')
  expect(pressed('A')).toHaveFocus()
  await user.keyboard('{ArrowLeft}')
  expect(pressed('C')).toHaveFocus()
  await user.keyboard('{Home}')
  expect(pressed('A')).toHaveFocus()
  await user.keyboard('{End}')
  expect(pressed('C')).toHaveFocus()

  // The Tab stop follows focus
  expect(pressed('C')).toHaveAttribute('tabindex', '0')
  expect(pressed('B')).toHaveAttribute('tabindex', '-1')
  // Up/Down are not this group's keys when horizontal
  await user.keyboard('{ArrowDown}')
  expect(pressed('C')).toHaveFocus()
})

test('arrows skip disabled items', async () => {
  const user = userEvent.setup()
  render(<Three disabledB />)
  pressed('A').focus()
  await user.keyboard('{ArrowRight}')
  expect(pressed('C')).toHaveFocus()
  await user.keyboard('{ArrowLeft}')
  expect(pressed('A')).toHaveFocus()
  // The pressed item is disabled, so the first enabled one is the Tab stop
  expect(pressed('B')).toBeDisabled()
})

test('a disabled pressed item hands the Tab stop to the first enabled one', () => {
  render(<Three disabledB />)
  expect(pressed('A')).toHaveAttribute('tabindex', '0')
  expect(pressed('C')).toHaveAttribute('tabindex', '-1')
})

test('rtl mirrors Left/Right', async () => {
  const user = userEvent.setup()
  render(
    <ToggleGroup type="single" aria-label="View" dir="rtl" defaultValue="a">
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
      <ToggleGroupItem value="c">C</ToggleGroupItem>
    </ToggleGroup>,
  )
  pressed('A').focus()
  await user.keyboard('{ArrowLeft}')
  expect(pressed('B')).toHaveFocus()
  await user.keyboard('{ArrowRight}')
  expect(pressed('A')).toHaveFocus()
})

test('vertical orientation uses Up/Down only', async () => {
  const user = userEvent.setup()
  render(
    <ToggleGroup type="single" aria-label="View" orientation="vertical" defaultValue="a">
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(screen.getByRole('group')).toHaveAttribute('data-orientation', 'vertical')
  pressed('A').focus()
  await user.keyboard('{ArrowRight}')
  expect(pressed('A')).toHaveFocus()
  await user.keyboard('{ArrowDown}')
  expect(pressed('B')).toHaveFocus()
  await user.keyboard('{ArrowUp}')
  expect(pressed('A')).toHaveFocus()
})

test('a disabled group disables every item and ignores clicks', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <ToggleGroup type="single" aria-label="View" disabled onValueChange={onValueChange}>
      <ToggleGroupItem value="a">A</ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(screen.getByRole('group')).toHaveAttribute('aria-disabled', 'true')
  expect(pressed('A')).toBeDisabled()
  await user.click(pressed('A'))
  expect(onValueChange).not.toHaveBeenCalled()
})

test('a disabled item cannot be pressed', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <ToggleGroup type="multiple" aria-label="Format" onValueChange={onValueChange}>
      <ToggleGroupItem value="a" disabled>
        A
      </ToggleGroupItem>
      <ToggleGroupItem value="b">B</ToggleGroupItem>
    </ToggleGroup>,
  )
  await user.click(pressed('A'))
  expect(onValueChange).not.toHaveBeenCalled()
})

test('item onClick runs first and preventDefault cancels the toggle', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
  render(
    <ToggleGroup type="single" aria-label="View">
      <ToggleGroupItem value="a" onClick={onClick}>
        A
      </ToggleGroupItem>
    </ToggleGroup>,
  )
  await user.click(pressed('A'))
  expect(onClick).toHaveBeenCalledTimes(1)
  expect(pressed('A')).toHaveAttribute('aria-pressed', 'false')
})

test('sizes map to the field heights', () => {
  render(
    <ToggleGroup type="single" aria-label="View" size="lg">
      <ToggleGroupItem value="a">A</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('A')).toHaveClass('h-control-lg')
})

test('defaults to md', () => {
  render(
    <ToggleGroup type="single" aria-label="View">
      <ToggleGroupItem value="a">A</ToggleGroupItem>
    </ToggleGroup>,
  )
  expect(pressed('A')).toHaveClass('h-control-md')
})

test('icons: decorative beside a label, named by aria-label when alone', () => {
  render(
    <ToggleGroup type="single" aria-label="View">
      <ToggleGroupItem
        value="a"
        iconLeft={<svg data-testid="l" />}
        iconRight={<svg data-testid="r" />}
      >
        List
      </ToggleGroupItem>
      <ToggleGroupItem value="b" icon={<svg data-testid="only" />} aria-label="Grid" />
    </ToggleGroup>,
  )
  expect(pressed('List')).toBeInTheDocument()
  expect(screen.getByTestId('l').parentElement).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByTestId('r').parentElement).toHaveAttribute('aria-hidden', 'true')
  const gridBtn = pressed('Grid')
  expect(gridBtn).toHaveClass('aspect-square')
  expect(screen.getByTestId('only').parentElement).toHaveAttribute('aria-hidden', 'true')
})

test('an item outside a group throws', () => {
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<ToggleGroupItem value="a">A</ToggleGroupItem>)).toThrow(
    'ToggleGroupItem must be rendered inside <ToggleGroup>',
  )
  spy.mockRestore()
})

test('type-level rules', () => {
  // @ts-expect-error a group needs a name
  const noName = <ToggleGroup type="single" />
  // @ts-expect-error an icon-only item needs aria-label
  const noLabel = <ToggleGroupItem value="a" icon={<svg />} />
  // @ts-expect-error multiple takes an array
  const wrongValue = <ToggleGroup type="multiple" aria-label="x" value="a" />
  expect([noName, noLabel, wrongValue]).toHaveLength(3)
})
