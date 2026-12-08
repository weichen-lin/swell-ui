import { type ChangeEvent, type FocusEvent, type KeyboardEvent, useState } from 'react'
import { createIcon } from '../../icons'
import { cn } from '../../lib/cn'
import { Button } from '../button'
import { compactButton, FieldFrame, type FieldLabelProps, type FieldProps } from '../input/field'

const MinusIcon = createIcon('minus', <path d="M5 12h14" />)
const PlusIcon = createIcon('plus', <path d="M5 12h14M12 5v14" />)

export type NumberFieldProps = Omit<
  FieldProps,
  'type' | 'label' | 'floating' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
> &
  FieldLabelProps & {
    /** Controlled value; `null` is an empty field. Pair it with `onValueChange`. */
    value?: number | null
    /**
     * Initial value of an uncontrolled field.
     * @defaultValue null
     */
    defaultValue?: number | null
    /**
     * Called with the committed number, or `null` when the field is emptied. Fires on blur, Enter,
     * the stepper buttons and the arrow, Page and Home/End keys, never while typing, and only when
     * the value actually changes.
     */
    onValueChange?: (value: number | null) => void
    /** Lowest allowed value; typed values below it are clamped on commit. */
    min?: number
    /** Highest allowed value; typed values above it are clamped on commit. */
    max?: number
    /**
     * Amount of an arrow key or stepper press. Committed values snap to multiples of it, counted
     * from `min` (or 0). An integer step makes the field integer-only.
     * @defaultValue 1
     */
    step?: number
    /**
     * Shows decrease and increase buttons inside the field.
     * @defaultValue false
     */
    stepper?: boolean
    /** Accessible name of the decrease button. @defaultValue 'Decrease' */
    decreaseLabel?: string
    /** Accessible name of the increase button. @defaultValue 'Increase' */
    increaseLabel?: string
    type?: never
  }

const format = (n: number | null) => (n === null ? '' : String(n))

const decimals = (n: number) => {
  const [, fraction = ''] = String(n).split('.')
  return fraction.length
}

/** Text to number: anything that is not a complete number ("", "-", ".") is `null`. */
function parse(text: string): number | null {
  const n = Number.parseFloat(text)
  return Number.isFinite(n) ? n : null
}

export function NumberField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  stepper = false,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  size = 'md',
  name,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ...props
}: NumberFieldProps) {
  const controlled = valueProp !== undefined
  const [internal, setInternal] = useState<number | null>(defaultValue)
  const value = controlled ? valueProp : internal
  const [text, setText] = useState(() => format(value))

  // An outside change replaces the text; one the text already stands for ("5" for 5) leaves it be
  const [seen, setSeen] = useState(value)
  if (!Object.is(seen, value)) {
    setSeen(value)
    if (parse(text) !== value) setText(format(value))
  }

  const integer = Number.isInteger(step)
  const pattern = integer ? /^-?\d*$/ : /^-?\d*\.?\d*$/
  const precision = Math.max(decimals(step), decimals(min ?? 0))

  /** Snaps to the step grid (from `min`, else 0), then clamps. Clamping wins over the grid. */
  const normalize = (n: number) => {
    const base = min ?? 0
    const snapped = step > 0 ? base + Math.round((n - base) / step) * step : n
    const clamped = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, snapped))
    return Number(clamped.toFixed(precision))
  }

  const commit = (next: number | null) => {
    setText(format(next))
    if (Object.is(next, value)) return
    if (!controlled) setInternal(next)
    onValueChange?.(next)
  }

  const commitText = () => commit(parse(text) === null ? null : normalize(parse(text) as number))

  // A pending edit is the starting point, so a press never discards what was typed
  const stepBy = (amount: number) => {
    const current = parse(text)
    // From empty, like a native number input: up starts at min (else one step), down at max (else -step)
    if (current === null) return commit(normalize((amount > 0 ? min : max) ?? amount))
    commit(normalize(normalize(current) + amount))
  }

  const current = parse(text)
  const atMin = min !== undefined && current !== null && current <= min
  const atMax = max !== undefined && current !== null && current >= max

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    // Rejected characters never reach the field; a "-" is out when negatives are
    if (!pattern.test(next) || (next.startsWith('-') && min !== undefined && min >= 0)) return
    setText(next)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || readOnly) return
    const keys: Record<string, () => void> = {
      ArrowUp: () => stepBy(step),
      ArrowDown: () => stepBy(-step),
      PageUp: () => stepBy(step * 10),
      PageDown: () => stepBy(-step * 10),
      Enter: commitText,
    }
    if (min !== undefined) keys.Home = () => commit(min)
    if (max !== undefined) keys.End = () => commit(max)
    const run = keys[e.key]
    if (!run) return
    // Enter keeps its default so a surrounding form still submits
    if (e.key !== 'Enter') e.preventDefault()
    run()
  }

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    onBlur?.(e)
    if (!readOnly) commitText()
  }

  return (
    <>
      <FieldFrame
        {...props}
        data-slot="number-field"
        size={size}
        type="text"
        // A text input with the spinbutton role: no native spinners or wheel stepping, unlike type="number"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- deliberate: see above
        role="spinbutton"
        inputMode={integer ? 'numeric' : 'decimal'}
        autoComplete="off"
        // The visible field has no name: its text can be mid-edit. The hidden input below carries the value
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        inputClassName={cn('tabular-nums', props.inputClassName)}
        actions={
          stepper && !disabled ? (
            <>
              <Button
                icon={<MinusIcon />}
                aria-label={decreaseLabel}
                intent="ghost"
                size={size}
                className={compactButton[size]}
                tabIndex={-1}
                disabled={readOnly || atMin}
                // Keep focus (and the caret) in the input
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => stepBy(-step)}
              />
              <Button
                icon={<PlusIcon />}
                aria-label={increaseLabel}
                intent="ghost"
                size={size}
                className={compactButton[size]}
                tabIndex={-1}
                disabled={readOnly || atMax}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => stepBy(step)}
              />
            </>
          ) : null
        }
      />
      {name ? <input type="hidden" name={name} value={format(value)} disabled={disabled} /> : null}
    </>
  )
}
