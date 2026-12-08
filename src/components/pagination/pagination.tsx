import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useState,
} from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons'
import { cn } from '../../lib/cn'
import { Button } from '../button'
import { Input } from '../input'

/** A page number, or a gap standing in for the pages left out. */
export type PaginationItem = number | 'ellipsis'

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

/**
 * The page buttons to show: the first and last `boundary` pages, `siblings` pages around the
 * current one, and an ellipsis for each gap. The count of slots is fixed
 * (`2 * boundary + 2 * siblings + 3`) so the control never changes width while paging; a gap of a
 * single page shows that page instead of an ellipsis.
 */
export function getPaginationRange(
  page: number,
  pages: number,
  siblings = 1,
  boundary = 1,
): PaginationItem[] {
  const slots = boundary * 2 + siblings * 2 + 3
  if (pages <= slots) return range(1, pages)

  const startPages = range(1, boundary)
  const endPages = range(pages - boundary + 1, pages)
  const siblingsStart = Math.max(
    Math.min(page - siblings, pages - boundary - siblings * 2 - 1),
    boundary + 2,
  )
  const siblingsEnd = Math.min(
    Math.max(page + siblings, boundary + siblings * 2 + 2),
    endPages.length > 0 ? endPages[0]! - 2 : pages - 1,
  )

  return [
    ...startPages,
    ...(siblingsStart > boundary + 2
      ? (['ellipsis'] as const)
      : boundary + 1 < pages - boundary
        ? [boundary + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < pages - boundary - 1
      ? (['ellipsis'] as const)
      : pages - boundary > boundary
        ? [pages - boundary]
        : []),
    ...endPages,
  ]
}

export type PaginationLabels = {
  /**
   * Names the `<nav>` landmark.
   * @defaultValue 'Pagination'
   */
  nav?: string
  /**
   * Accessible name of the previous button.
   * @defaultValue 'Previous page'
   */
  previous?: string
  /**
   * Accessible name of the next button.
   * @defaultValue 'Next page'
   */
  next?: string
  /**
   * Accessible name of the page input.
   * @defaultValue 'Page'
   */
  page?: string
  /**
   * Accessible name of a numbered page button.
   * @defaultValue (page) => `Page ${page}`
   */
  goToPage?: (page: number) => string
  /**
   * Text after the page input in `compact`, and after the jump input.
   * @defaultValue (pages) => `of ${pages}`
   */
  of?: (pages: number) => ReactNode
}

export type PaginationProps = Omit<ComponentProps<'nav'>, 'children' | 'onChange'> & {
  /** Current page, 1-based. Controlled. */
  page: number
  /** Number of pages. Below 1 counts as 1. */
  pages: number
  /** Called with the new page (always within 1..pages) when the user changes it. */
  onPageChange: (page: number) => void
  /** Item count, shown as text before the controls (see `formatTotal`). */
  total?: number
  /**
   * Renders the `total` text; use it to translate or reword it.
   * @defaultValue (total) => `${total.toLocaleString()} items`
   */
  formatTotal?: (total: number) => ReactNode
  /**
   * Compact layout: previous, a page input with "of N", next. Without it: previous, numbered page
   * buttons with ellipses, next.
   * @defaultValue false
   */
  compact?: boolean
  /**
   * Adds the page input (with "of N") after the buttons in the full layout. Always on in
   * `compact`.
   * @defaultValue false
   */
  showJump?: boolean
  /**
   * Control height and text size; matches Button and Input.
   * @defaultValue 'md'
   */
  size?: 'sm' | 'md'
  /**
   * Disables every control.
   * @defaultValue false
   */
  disabled?: boolean
  /**
   * Makes each page button (and previous/next) a real `<a href>` for SEO, new-tab opens and
   * routers that read the URL. A plain click still calls `onPageChange` instead of navigating;
   * a modified click (Cmd/Ctrl/Shift, middle button) opens the link as usual.
   */
  getPageHref?: (page: number) => string
  /** Pages shown on each side of the current page in the full layout. @defaultValue 1 */
  siblingCount?: number
  /** Pages always shown at the start and end in the full layout. @defaultValue 1 */
  boundaryCount?: number
  /** Replaces the English accessible names and text, for translation. */
  labels?: PaginationLabels
}

const defaults = {
  nav: 'Pagination',
  previous: 'Previous page',
  next: 'Next page',
  page: 'Page',
  goToPage: (page: number) => `Page ${page}`,
  of: (pages: number) => `of ${pages}`,
}

const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/**
 * Previous / next with numbered pages, or a compact "page N of M" input. Controlled: you own
 * `page` and update it from `onPageChange`.
 */
export function Pagination({
  page: pageProp,
  pages: pagesProp,
  onPageChange,
  total,
  formatTotal = (n) => `${n.toLocaleString()} items`,
  compact = false,
  showJump = false,
  size = 'md',
  disabled = false,
  getPageHref,
  siblingCount = 1,
  boundaryCount = 1,
  labels,
  className,
  ...props
}: PaginationProps) {
  const l = { ...defaults, ...labels }
  const pages = Math.max(1, Math.floor(pagesProp) || 1)
  const page = Math.min(pages, Math.max(1, Math.floor(pageProp) || 1))
  const [draft, setDraft] = useState<string | null>(null)

  const go = (target: number) => {
    if (disabled || target === page || target < 1 || target > pages) return
    onPageChange(target)
  }

  const commit = () => {
    const text = draft?.trim()
    setDraft(null)
    if (text && /^\d+$/.test(text)) go(Math.min(pages, Math.max(1, Number(text))))
  }

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commit()
    } else if (e.key === 'Escape') {
      setDraft(null)
    }
  }

  // With getPageHref the control is a link; a plain click is handled in place
  const pageButton = (
    target: number,
    opts: {
      name: string
      intent: 'primary' | 'secondary' | 'ghost'
      content?: ReactNode
      icon?: ReactNode
      current?: boolean
      className?: string
    },
  ) => {
    const { content, icon, name, current, ...rest } = opts
    const inert = disabled || target < 1 || target > pages
    const common = {
      size,
      'aria-label': name,
      'aria-current': current ? ('page' as const) : undefined,
      disabled: inert,
      ...rest,
    }
    if (getPageHref && !inert) {
      const link = (
        <a
          href={getPageHref(target)}
          onClick={(e) => {
            if (!isPlainClick(e)) return
            e.preventDefault()
            go(target)
          }}
        >
          {icon ?? content}
        </a>
      )
      return icon ? (
        <Button {...common} icon={icon} asChild>
          {link}
        </Button>
      ) : (
        <Button {...common} asChild>
          {link}
        </Button>
      )
    }
    return icon ? (
      <Button {...common} icon={icon} onClick={() => go(target)} />
    ) : (
      <Button {...common} onClick={() => go(target)}>
        {content}
      </Button>
    )
  }

  const prev = pageButton(page - 1, {
    name: l.previous,
    intent: 'secondary',
    icon: <ChevronLeftIcon />,
  })
  const next = pageButton(page + 1, {
    name: l.next,
    intent: 'secondary',
    icon: <ChevronRightIcon />,
  })

  const jump = (
    <div data-slot="pagination-jump" className="flex items-center gap-2 text-sm text-fg-muted">
      <Input
        aria-label={l.page}
        size={size}
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        value={draft ?? String(page)}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={commit}
        onKeyDown={onInputKeyDown}
        className={cn('w-14', pages > 999 && 'w-18')}
        inputClassName="text-center tabular-nums"
      />
      <span>{l.of(pages)}</span>
    </div>
  )

  const items = compact ? [] : getPaginationRange(page, pages, siblingCount, boundaryCount)

  return (
    <nav
      aria-label={l.nav}
      {...props}
      data-slot="pagination"
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-2', className)}
    >
      {total !== undefined && (
        <span data-slot="pagination-total" className="text-sm text-fg-muted">
          {formatTotal(total)}
        </span>
      )}
      <div data-slot="pagination-controls" className="flex items-center gap-2">
        {prev}
        {compact ? (
          jump
        ) : (
          <ul className="m-0 flex list-none items-center gap-1 p-0">
            {items.map((item, i) =>
              item === 'ellipsis' ? (
                <li
                  // Positions are stable: at most one gap on each side
                  key={`ellipsis-${i}`}
                  data-slot="pagination-ellipsis"
                  aria-hidden
                  className="inline-flex min-w-control-sm items-center justify-center text-sm text-fg-muted select-none"
                >
                  …
                </li>
              ) : (
                <li key={item} className="flex">
                  {pageButton(item, {
                    name: l.goToPage(item),
                    intent: item === page ? 'primary' : 'ghost',
                    content: item,
                    current: item === page,
                    className: 'min-w-control-sm tabular-nums',
                  })}
                </li>
              ),
            )}
          </ul>
        )}
        {next}
        {!compact && showJump && jump}
      </div>
    </nav>
  )
}
