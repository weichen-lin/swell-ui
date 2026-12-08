import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test, vi } from 'vite-plus/test'
import { NumberField } from './number-field'

const field = (name = 'Minutes') => screen.getByRole('spinbutton', { name })

test('is a spinbutton text input with decimal or numeric input mode and its own slot', () => {
  const { rerender } = render(<NumberField label="Minutes" />)
  const input = field()
  expect(input).toHaveAttribute('type', 'text')
  expect(input).toHaveAttribute('inputmode', 'numeric')
  expect(input).toHaveAttribute('data-slot', 'number-field')
  expect(input).toHaveValue('')
  rerender(<NumberField label="Minutes" step={0.5} />)
  expect(field()).toHaveAttribute('inputmode', 'decimal')
})

test('aria-valuemin/max/now; now is omitted while empty', async () => {
  render(<NumberField label="Minutes" min={0} max={60} defaultValue={15} />)
  const input = field()
  expect(input).toHaveAttribute('aria-valuemin', '0')
  expect(input).toHaveAttribute('aria-valuemax', '60')
  expect(input).toHaveAttribute('aria-valuenow', '15')
  await userEvent.clear(input)
  await userEvent.tab()
  expect(input).not.toHaveAttribute('aria-valuenow')
  expect(input).toHaveValue('')
})

test('no aria-valuemin/max without bounds', () => {
  render(<NumberField label="Minutes" />)
  expect(field()).not.toHaveAttribute('aria-valuemin')
  expect(field()).not.toHaveAttribute('aria-valuemax')
})

test('rejects non-numeric characters, allows intermediate text, emits only on blur', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Minutes" step={0.1} onValueChange={onValueChange} />)
  const input = field()
  await userEvent.type(input, 'a1b.2-c')
  expect(input).toHaveValue('1.2')
  expect(onValueChange).not.toHaveBeenCalled()
  await userEvent.tab()
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(1.2)
})

test('intermediate "-" and "1." are typeable; a lone "-" commits as empty', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Offset" step={0.5} onValueChange={onValueChange} />)
  const input = field('Offset')
  await userEvent.type(input, '-')
  expect(input).toHaveValue('-')
  await userEvent.tab()
  expect(input).toHaveValue('')
  expect(onValueChange).not.toHaveBeenCalled()
  await userEvent.type(input, '1.')
  expect(input).toHaveValue('1.')
  await userEvent.tab()
  expect(input).toHaveValue('1')
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(1)
})

test('integer step rejects "." and a non-negative min rejects "-"', async () => {
  render(<NumberField label="Minutes" min={0} />)
  const input = field()
  await userEvent.type(input, '-1.5')
  expect(input).toHaveValue('15')
})

test('clamps to min and max on commit', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Minutes" min={5} max={60} onValueChange={onValueChange} />)
  const input = field()
  await userEvent.type(input, '99')
  await userEvent.tab()
  expect(input).toHaveValue('60')
  expect(onValueChange).toHaveBeenLastCalledWith(60)
  await userEvent.clear(input)
  await userEvent.type(input, '1')
  await userEvent.tab()
  expect(input).toHaveValue('5')
  expect(onValueChange).toHaveBeenLastCalledWith(5)
})

test('snaps to the step grid counted from min', async () => {
  render(<NumberField label="Minutes" min={2} step={5} />)
  const input = field()
  await userEvent.type(input, '13')
  await userEvent.tab()
  expect(input).toHaveValue('12')

  await userEvent.clear(input)
  await userEvent.type(input, '15')
  await userEvent.tab()
  expect(input).toHaveValue('17')
})

test('decimal steps do not accumulate float error', async () => {
  render(<NumberField label="Rate" step={0.1} defaultValue={0.2} />)
  const input = field('Rate')
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(input).toHaveValue('0.3')
})

test('Enter commits and keeps its default so a form still submits', async () => {
  const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
  const onValueChange = vi.fn()
  render(
    <form onSubmit={onSubmit}>
      <NumberField label="Minutes" max={10} onValueChange={onValueChange} />
      <button type="submit">Save</button>
    </form>,
  )
  await userEvent.type(field(), '42{Enter}')
  expect(field()).toHaveValue('10')
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(10)
  expect(onSubmit).toHaveBeenCalledTimes(1)
})

test('arrow and page keys step; Home/End jump to defined bounds', async () => {
  const onValueChange = vi.fn()
  render(
    <NumberField
      label="Minutes"
      min={0}
      max={100}
      step={2}
      defaultValue={50}
      onValueChange={onValueChange}
    />,
  )
  const input = field()
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(input).toHaveValue('52')
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  expect(input).toHaveValue('48')
  await userEvent.keyboard('{PageUp}')
  expect(input).toHaveValue('68')
  await userEvent.keyboard('{PageDown}{PageDown}')
  expect(input).toHaveValue('28')
  await userEvent.keyboard('{End}')
  expect(input).toHaveValue('100')
  await userEvent.keyboard('{ArrowUp}')
  expect(input).toHaveValue('100')
  await userEvent.keyboard('{Home}')
  expect(input).toHaveValue('0')
  expect(onValueChange).toHaveBeenLastCalledWith(0)
})

test('Home/End keep their caret behavior without bounds', () => {
  render(<NumberField label="Minutes" defaultValue={5} />)
  const input = field()
  expect(fireEvent.keyDown(input, { key: 'Home' })).toBe(true)
  expect(fireEvent.keyDown(input, { key: 'End' })).toBe(true)
  expect(fireEvent.keyDown(input, { key: 'ArrowUp' })).toBe(false)
  expect(input).toHaveValue('6')
})

test('arrow keys step from empty (clamped into range) and from pending typed text', async () => {
  render(<NumberField label="Minutes" min={1} />)
  const input = field()
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  expect(input).toHaveValue('1')
  await userEvent.clear(input)
  await userEvent.type(input, '7{ArrowUp}')
  expect(input).toHaveValue('8')
})

test('clearing the field emits null', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Minutes" defaultValue={5} onValueChange={onValueChange} />)
  await userEvent.clear(field())
  await userEvent.tab()
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null)
})

test('does not emit when the committed value is unchanged', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Minutes" defaultValue={5} onValueChange={onValueChange} />)
  await userEvent.click(field())
  await userEvent.tab()
  expect(onValueChange).not.toHaveBeenCalled()
})

test('uncontrolled: defaultValue seeds the text', () => {
  render(<NumberField label="Minutes" defaultValue={30} />)
  expect(field()).toHaveValue('30')
})

test('controlled: follows value and reports through onValueChange', async () => {
  const onValueChange = vi.fn()
  function Controlled() {
    const [v, setV] = useState<number | null>(10)
    return (
      <>
        <NumberField
          label="Minutes"
          value={v}
          onValueChange={(next) => {
            onValueChange(next)
            setV(next)
          }}
        />
        <button onClick={() => setV(42)}>Set 42</button>
      </>
    )
  }
  render(<Controlled />)
  const input = field()
  expect(input).toHaveValue('10')
  await userEvent.clear(input)
  await userEvent.type(input, '25')
  await userEvent.tab()
  expect(onValueChange).toHaveBeenLastCalledWith(25)
  await userEvent.click(screen.getByRole('button', { name: 'Set 42' }))
  expect(input).toHaveValue('42')
  expect(input).toHaveAttribute('aria-valuenow', '42')
})

test('controlled null shows an empty field', () => {
  const { rerender } = render(<NumberField label="Minutes" value={5} onValueChange={() => {}} />)
  expect(field()).toHaveValue('5')
  rerender(<NumberField label="Minutes" value={null} onValueChange={() => {}} />)
  expect(field()).toHaveValue('')
})

test('stepper: buttons are named, out of the tab order, and step', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Minutes" stepper defaultValue={5} onValueChange={onValueChange} />)
  const up = screen.getByRole('button', { name: 'Increase' })
  const down = screen.getByRole('button', { name: 'Decrease' })
  expect(up).toHaveAttribute('tabindex', '-1')
  expect(down).toHaveAttribute('tabindex', '-1')
  await userEvent.click(up)
  await userEvent.click(up)
  await userEvent.click(down)
  expect(field()).toHaveValue('6')
  expect(onValueChange.mock.calls.map((c) => c[0])).toEqual([6, 7, 6])
})

test('stepper: disabled at the bounds', async () => {
  render(<NumberField label="Minutes" stepper min={0} max={2} defaultValue={1} />)
  const up = screen.getByRole('button', { name: 'Increase' })
  const down = screen.getByRole('button', { name: 'Decrease' })
  await userEvent.click(up)
  expect(field()).toHaveValue('2')
  expect(up).toHaveAttribute('aria-disabled', 'true')
  expect(down).not.toHaveAttribute('aria-disabled', 'true')
  await userEvent.click(down)
  await userEvent.click(down)
  expect(field()).toHaveValue('0')
  expect(down).toHaveAttribute('aria-disabled', 'true')
  await userEvent.click(down)
  expect(field()).toHaveValue('0')
})

test('stepper: absent by default and when disabled; inert when read-only', () => {
  const { rerender } = render(<NumberField label="Minutes" />)
  expect(screen.queryByRole('button')).toBeNull()
  rerender(<NumberField label="Minutes" stepper disabled />)
  expect(screen.queryByRole('button')).toBeNull()
  rerender(<NumberField label="Minutes" stepper readOnly defaultValue={3} />)
  expect(screen.getByRole('button', { name: 'Increase' })).toHaveAttribute('aria-disabled', 'true')
})

test('stepper labels can be localized', () => {
  render(<NumberField label="Minutes" stepper increaseLabel="增加" decreaseLabel="減少" />)
  expect(screen.getByRole('button', { name: '增加' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '減少' })).toBeInTheDocument()
})

test('read-only: keys and blur change nothing', async () => {
  const onValueChange = vi.fn()
  render(<NumberField label="Minutes" readOnly defaultValue={5} onValueChange={onValueChange} />)
  const input = field()
  input.focus()
  await userEvent.keyboard('{ArrowUp}')
  await userEvent.tab()
  expect(input).toHaveValue('5')
  expect(onValueChange).not.toHaveBeenCalled()
})

test('wheel does not change the value', () => {
  render(<NumberField label="Minutes" defaultValue={5} />)
  fireEvent.wheel(field(), { deltaY: -100 })
  expect(field()).toHaveValue('5')
})

test('name goes to a hidden input holding the committed value, not the visible text', async () => {
  const { container } = render(
    <form>
      <NumberField label="Minutes" name="minutes" defaultValue={5} />
    </form>,
  )
  const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement
  expect(hidden).toHaveAttribute('name', 'minutes')
  expect(hidden).toHaveValue('5')
  expect(field()).not.toHaveAttribute('name')
  await userEvent.clear(field())
  await userEvent.type(field(), '12')
  expect(hidden).toHaveValue('5')
  await userEvent.tab()
  expect(hidden).toHaveValue('12')
  expect(new FormData(container.querySelector('form') as HTMLFormElement).get('minutes')).toBe('12')
  await userEvent.clear(field())
  await userEvent.tab()
  expect(hidden).toHaveValue('')
})

test('no hidden input without a name', () => {
  const { container } = render(<NumberField label="Minutes" />)
  expect(container.querySelector('input[type="hidden"]')).toBeNull()
})

test('shares Input chrome: label, helper text, error, required, sizes', () => {
  const { rerender } = render(
    <NumberField label="Minutes" helperText="Between 1 and 60" required size="lg" />,
  )
  const input = field()
  expect(input).toBeRequired()
  expect(input).toHaveAccessibleDescription('Between 1 and 60')
  expect(input.closest('[data-slot="input-control"]')).toHaveClass('h-control-lg')
  rerender(<NumberField label="Minutes" error="Too long" />)
  expect(field()).toHaveAttribute('aria-invalid', 'true')
  expect(field()).toHaveAccessibleDescription('Too long')
})

test('className goes to the wrapper; inputClassName, ref and other props to the input', () => {
  const ref = { current: null as HTMLInputElement | null }
  render(
    <NumberField
      ref={ref}
      label="Minutes"
      className="w-40"
      inputClassName="text-center"
      placeholder="0"
    />,
  )
  const input = field()
  expect(ref.current).toBe(input)
  expect(input).toHaveClass('text-center')
  expect(input).toHaveAttribute('placeholder', '0')
  expect(input.closest('[data-slot="input-field"]')).toHaveClass('w-40')
})

test('disabled field with aria-label only', () => {
  render(<NumberField aria-label="Minutes" disabled defaultValue={1} />)
  expect(field()).toBeDisabled()
})

test('user onBlur and onKeyDown still run', async () => {
  const onBlur = vi.fn()
  const onKeyDown = vi.fn()
  render(<NumberField label="Minutes" onBlur={onBlur} onKeyDown={onKeyDown} />)
  await userEvent.type(field(), '1')
  await userEvent.tab()
  expect(onKeyDown).toHaveBeenCalled()
  expect(onBlur).toHaveBeenCalledTimes(1)
})
