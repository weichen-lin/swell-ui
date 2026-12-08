import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { cn } from '../../lib/cn'
import { useMergedRef } from '../input/field'

export type ToggleGroupSize = 'sm' | 'md' | 'lg'
type Orientation = 'horizontal' | 'vertical'

type ToggleGroupContextValue = {
  size: ToggleGroupSize
  orientation: Orientation
  disabled: boolean
  /** The item that is the group's single Tab stop. `null` until the first layout pass. */
  tabStop: string | null
  setTabStop: (value: string) => void
  isPressed: (value: string) => boolean
  toggle: (value: string) => void
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null)

function useToggleGroupContext() {
  const context = useContext(ToggleGroupContext)
  if (!context) throw new Error('ToggleGroupItem must be rendered inside <ToggleGroup>')
  return context
}

// A group needs a name (APG group); one of the two is required
type ToggleGroupLabel =
  | {
      /** Names the group. Pass this or `aria-labelledby`. */
      'aria-label': string
      'aria-labelledby'?: never
    }
  | {
      /** Id of the element that names the group. Pass this or `aria-label`. */
      'aria-labelledby': string
      'aria-label'?: never
    }

export type ToggleGroupBaseProps = Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'role' | 'aria-label' | 'aria-labelledby'
> & {
  /**
   * Item height and text size; heights (34 / 38 / 42px) match Input and Select.
   * @defaultValue 'md'
   */
  size?: ToggleGroupSize
  /**
   * Layout axis. Sets which arrow keys move focus: Left/Right for `horizontal` (mirrored in
   * RTL), Up/Down for `vertical`.
   * @defaultValue 'horizontal'
   */
  orientation?: Orientation
  /**
   * Disables every item; arrow keys and Tab skip the group.
   * @defaultValue false
   */
  disabled?: boolean
}

export type ToggleGroupSingleProps = ToggleGroupBaseProps &
  ToggleGroupLabel & {
    /** At most one item is pressed. */
    type: 'single'
    /** Pressed item's `value`, or `null` for none (controlled). Pair it with `onValueChange`. */
    value?: string | null
    /** Initially pressed item's `value` when uncontrolled. Defaults to none. */
    defaultValue?: string | null
    /** Called with the new `value`, or `null` when the pressed item is pressed again. */
    onValueChange?: (value: string | null) => void
    /**
     * Pressing the pressed item does nothing, so one item always stays pressed (give it a
     * `value` or `defaultValue`). Off: pressing it again clears the selection.
     * @defaultValue false
     */
    required?: boolean
  }

export type ToggleGroupMultipleProps = ToggleGroupBaseProps &
  ToggleGroupLabel & {
    /** Any number of items are pressed. */
    type: 'multiple'
    /** Pressed items' `value`s (controlled). Pair it with `onValueChange`. */
    value?: string[]
    /** Initially pressed items' `value`s when uncontrolled. */
    defaultValue?: string[]
    /** Called with the new list of pressed `value`s, in the order they were pressed. */
    onValueChange?: (value: string[]) => void
    required?: never
  }

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps

const keyMoves: Record<string, (index: number, last: number, rtl: boolean) => number> = {
  ArrowRight: (i, last, rtl) => (rtl ? (i === 0 ? last : i - 1) : i === last ? 0 : i + 1),
  ArrowLeft: (i, last, rtl) => (rtl ? (i === last ? 0 : i + 1) : i === 0 ? last : i - 1),
  ArrowDown: (i, last) => (i === last ? 0 : i + 1),
  ArrowUp: (i, last) => (i === 0 ? last : i - 1),
  Home: () => 0,
  End: (_, last) => last,
}

const axisKeys: Record<Orientation, string[]> = {
  horizontal: ['ArrowLeft', 'ArrowRight', 'Home', 'End'],
  vertical: ['ArrowUp', 'ArrowDown', 'Home', 'End'],
}

/** This group's own enabled items, in DOM order; a nested group's items are not ours. */
function enabledItems(root: HTMLElement) {
  return [
    ...root.querySelectorAll<HTMLButtonElement>('[data-slot="toggle-group-item"]:not(:disabled)'),
  ].filter((item) => item.closest('[data-slot="toggle-group"]') === root)
}

const asList = (value: string | null | string[] | undefined) =>
  Array.isArray(value) ? value : value == null ? [] : [value]

/**
 * A row of connected buttons, each pressed or not (WAI-ARIA `aria-pressed` buttons in a
 * `role="group"`). `type="single"` for one choice from a few presets or a view switch;
 * `type="multiple"` for independent flags such as bold/italic. For a choice that is submitted
 * with a form, use RadioGroup.
 *
 * Everything not listed as an own prop (`id`, `data-*`, `onKeyDown`, ...) goes to the root
 * `<div>`, not to the items.
 */
export function ToggleGroup({
  type,
  value,
  defaultValue,
  onValueChange,
  required = false,
  size = 'md',
  orientation = 'horizontal',
  disabled = false,
  className,
  ref,
  onKeyDown,
  children,
  ...props
}: ToggleGroupProps) {
  // The union's value/callback types are tied to `type`, which a rest destructure loses
  const [inner, setInner] = useState<string | null | string[]>(() =>
    type === 'multiple'
      ? asList(defaultValue)
      : ((defaultValue as string | null | undefined) ?? null),
  )
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const pressed = asList(current)

  const rootRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(rootRef, ref)
  const [tabStop, setTabStop] = useState<string | null>(null)

  const commit = (next: string | null | string[]) => {
    if (!controlled) setInner(next)
    ;(onValueChange as ((value: typeof next) => void) | undefined)?.(next)
  }

  const toggle = (item: string) => {
    if (type === 'multiple') {
      commit(pressed.includes(item) ? pressed.filter((v) => v !== item) : [...pressed, item])
    } else if (pressed.includes(item)) {
      if (!required) commit(null)
    } else {
      commit(item)
    }
  }

  // Roving tabindex: keep the last focused item as the Tab stop while it can still take focus;
  // otherwise fall back to the pressed item, then the first enabled one. Runs after every render
  // because items can be disabled or removed without this component's own state changing.
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- intentionally every render, see above
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = enabledItems(root)
    if (tabStop !== null && items.some((item) => item.dataset.value === tabStop)) return
    const fallback = items.find((item) => item.getAttribute('aria-pressed') === 'true') ?? items[0]
    // oxlint-disable-next-line react-hooks/set-state-in-effect -- derived from the DOM, which render cannot read
    setTabStop(fallback?.dataset.value ?? null)
  })

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    const move = keyMoves[e.key]
    if (
      e.defaultPrevented ||
      !move ||
      !axisKeys[orientation].includes(e.key) ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    ) {
      return
    }
    const items = enabledItems(e.currentTarget)
    const index = items.indexOf(e.target as HTMLButtonElement)
    if (index === -1) return
    e.preventDefault()
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    items[move(index, items.length - 1, rtl)].focus()
  }

  return (
    <ToggleGroupContext.Provider
      value={{
        size,
        orientation,
        disabled,
        tabStop,
        setTabStop,
        isPressed: (item) => pressed.includes(item),
        toggle,
      }}
    >
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrow keys bubble up from the items (APG roving focus); the group itself is not a control */}
      <div
        {...props}
        ref={mergedRef}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset would add form semantics and default styling; APG uses role=group on a div
        role="group"
        aria-disabled={disabled || undefined}
        data-slot="toggle-group"
        data-orientation={orientation}
        data-disabled={disabled || undefined}
        className={cn(
          'inline-flex w-fit',
          orientation === 'vertical' ? 'flex-col items-stretch' : 'items-stretch',
          className,
        )}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  )
}

// State rules sit inside :where(), so each weighs one class and a caller's `hover:bg-x` or
// `aria-pressed:bg-x` in className outranks it (same rule as Button). Written out in full: Tailwind
// only generates classes it finds as literal strings, never ones assembled at runtime.

const itemBase = [
  'relative inline-flex min-w-0 cursor-pointer items-center justify-center gap-2 border font-medium',
  'whitespace-nowrap select-none touch-manipulation [-webkit-tap-highlight-color:transparent]',
  'transition-[color,background-color,border-color] duration-150 ease-out',
  'border-input-border bg-input-bg text-fg',
  '[@media(hover:hover)]:[&:where(:hover:not(:disabled):not([aria-pressed=true]))]:border-input-border-hover [@media(hover:hover)]:[&:where(:hover:not(:disabled):not([aria-pressed=true]))]:bg-surface-muted',
  // Pressed swaps text and page colors (dark on light, light on dark): the brand color stays
  // reserved for primary actions, and the state reads without relying on hue. Not the inverse
  // tokens: those stay dark in dark mode, too close to an unpressed item there
  '[&:where([aria-pressed=true])]:border-fg [&:where([aria-pressed=true])]:bg-fg [&:where([aria-pressed=true])]:text-bg',
  // Raised so the focus ring, hover border and pressed border sit above the neighbours' overlap
  'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
  '[&:where([aria-pressed=true])]:z-[5]',
  'disabled:cursor-not-allowed disabled:opacity-50',
  // Forced colors drops fills: pressed becomes the highlight pair, disabled goes gray
  'forced-colors:border-[ButtonText] forced-colors:bg-[ButtonFace] forced-colors:text-[ButtonText]',
  'forced-colors:[&:where([aria-pressed=true])]:bg-[Highlight] forced-colors:[&:where([aria-pressed=true])]:text-[HighlightText]',
  'forced-colors:disabled:border-[GrayText] forced-colors:disabled:text-[GrayText] forced-colors:disabled:opacity-100',
]

const itemSize: Record<ToggleGroupSize, string> = {
  sm: 'h-control-sm text-sm [--tg-p:--spacing(2.75)] [--tg-icon:1rem]',
  md: 'h-control-md text-sm [--tg-p:--spacing(3.75)] [--tg-icon:1rem]',
  lg: 'h-control-lg text-base [--tg-p:--spacing(4.75)] [--tg-icon:18px]',
}

// Icon-only: square, its width follows the size's height
const squareItem = 'aspect-square px-0'
const textItem = 'px-(--tg-p)'

const itemOrientation: Record<Orientation, string> = {
  // Neighbours share one border: pull each later item over its predecessor's edge
  horizontal: 'rounded-none first:rounded-s-control last:rounded-e-control not-first:-ms-px',
  vertical: 'rounded-none first:rounded-t-control last:rounded-b-control not-first:-mt-px',
}

type ItemContentProps = {
  /** Icon before the label; hidden from assistive tech. */
  iconLeft?: ReactNode
  /** Icon after the label; hidden from assistive tech. */
  iconRight?: ReactNode
  icon?: never
}

type TextItemProps = ItemContentProps & { children?: ReactNode }

type IconOnlyItemProps = {
  /** Renders a square icon-only item. */
  icon: NonNullable<ReactNode>
  /** Required: an icon has no text to name the item. */
  'aria-label': string
  iconLeft?: never
  iconRight?: never
  children?: never
}

export type ToggleGroupItemProps = Omit<
  ComponentProps<'button'>,
  'value' | 'type' | 'role' | 'children' | 'aria-pressed' | 'aria-label'
> & {
  /** Identifies the item in the group's `value`. Must be unique within the group. */
  value: string
} & ((TextItemProps & { 'aria-label'?: string }) | IconOnlyItemProps)

/** One toggle button. Its pressed state comes from the group's `value`; set `aria-label` when it has only an icon. */
export function ToggleGroupItem({
  value,
  icon,
  iconLeft,
  iconRight,
  disabled = false,
  className,
  onClick,
  onFocus,
  children,
  ...props
}: ToggleGroupItemProps) {
  const group = useToggleGroupContext()
  const pressed = group.isPressed(value)
  const isDisabled = group.disabled || disabled
  const iconOnly = icon != null && icon !== false

  const wrap = (node: ReactNode) => (
    <span
      aria-hidden
      className="inline-flex shrink-0 [&_:where(svg:not([class*=size-]))]:size-(--tg-icon)"
    >
      {node}
    </span>
  )

  return (
    <button
      {...props}
      type="button"
      aria-pressed={pressed}
      // Roving tabindex: Tab enters on the group's one stop, arrows move within it. Before the
      // first layout pass (SSR) every item is reachable.
      tabIndex={group.tabStop === null || group.tabStop === value ? 0 : -1}
      disabled={isDisabled}
      data-slot="toggle-group-item"
      data-value={value}
      className={cn(
        itemBase,
        itemSize[group.size],
        iconOnly ? squareItem : textItem,
        !iconOnly && iconLeft ? 'ps-[calc(var(--tg-p)-4px)]' : '',
        !iconOnly && iconRight ? 'pe-[calc(var(--tg-p)-4px)]' : '',
        itemOrientation[group.orientation],
        className,
      )}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) group.toggle(value)
      }}
      onFocus={(e) => {
        onFocus?.(e)
        group.setTabStop(value)
      }}
    >
      {iconOnly ? (
        wrap(icon)
      ) : (
        <>
          {iconLeft ? wrap(iconLeft) : null}
          {children}
          {iconRight ? wrap(iconRight) : null}
        </>
      )}
    </button>
  )
}
