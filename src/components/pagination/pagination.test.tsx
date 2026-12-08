import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { expect, test, vi } from 'vite-plus/test'
import { getPaginationRange, Pagination } from './pagination'

const E = 'ellipsis'

test('range shows every page when they fit the fixed slots', () => {
  expect(getPaginationRange(3, 1)).toEqual([1])
  expect(getPaginationRange(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
})

test('range collapses to one ellipsis near the start and end', () => {
  expect(getPaginationRange(1, 10)).toEqual([1, 2, 3, 4, 5, E, 10])
  expect(getPaginationRange(3, 10)).toEqual([1, 2, 3, 4, 5, E, 10])
  expect(getPaginationRange(10, 10)).toEqual([1, E, 6, 7, 8, 9, 10])
  expect(getPaginationRange(8, 10)).toEqual([1, E, 6, 7, 8, 9, 10])
})

test('range has two ellipses in the middle and keeps the slot count fixed', () => {
  expect(getPaginationRange(5, 10)).toEqual([1, E, 4, 5, 6, E, 10])
  expect(getPaginationRange(50, 100)).toEqual([1, E, 49, 50, 51, E, 100])
  for (let p = 1; p <= 30; p++) expect(getPaginationRange(p, 30)).toHaveLength(7)
})

test('range honours siblings and boundary', () => {
  expect(getPaginationRange(10, 20, 2, 2)).toEqual([1, 2, E, 8, 9, 10, 11, 12, E, 19, 20])
  expect(getPaginationRange(10, 20, 0, 1)).toEqual([1, E, 10, E, 20])
})

test('renders a labelled nav with the slot and passes props through', () => {
  const ref = createRef<HTMLElement>()
  render(
    <Pagination
      ref={ref}
      page={1}
      pages={5}
      onPageChange={() => {}}
      className="custom"
      id="pg"
      aria-label="Results"
    />,
  )
  const nav = screen.getByRole('navigation', { name: 'Results' })
  expect(nav).toHaveAttribute('data-slot', 'pagination')
  expect(nav).toHaveAttribute('id', 'pg')
  expect(nav).toHaveClass('custom', 'flex')
  expect(ref.current).toBe(nav)
})

test('default nav name is Pagination', () => {
  render(<Pagination page={1} pages={5} onPageChange={() => {}} />)
  expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
})

test('marks only the current page with aria-current', () => {
  render(<Pagination page={5} pages={10} onPageChange={() => {}} />)
  expect(screen.getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('button', { name: 'Page 4' })).not.toHaveAttribute('aria-current')
  expect(document.querySelectorAll('[aria-current="page"]')).toHaveLength(1)
  expect(screen.getAllByText('…')).toHaveLength(2)
})

test('page buttons, previous and next call onPageChange', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={5} pages={10} onPageChange={onPageChange} />)
  await userEvent.click(screen.getByRole('button', { name: 'Page 6' }))
  await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
  await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
  await userEvent.click(screen.getByRole('button', { name: 'Page 5' }))
  expect(onPageChange.mock.calls).toEqual([[6], [4], [6]])
})

test('previous is disabled on the first page and next on the last', async () => {
  const onPageChange = vi.fn()
  const { rerender } = render(<Pagination page={1} pages={3} onPageChange={onPageChange} />)
  const prev = screen.getByRole('button', { name: 'Previous page' })
  expect(prev).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getByRole('button', { name: 'Next page' })).not.toHaveAttribute('aria-disabled')
  await userEvent.click(prev)
  expect(onPageChange).not.toHaveBeenCalled()

  rerender(<Pagination page={3} pages={3} onPageChange={onPageChange} />)
  expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute('aria-disabled', 'true')
})

test('one page disables both arrows; invalid page and pages are clamped', () => {
  render(<Pagination page={9} pages={0} onPageChange={() => {}} />)
  expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('aria-disabled')
  expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute('aria-disabled')
  expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
})

test('disabled blocks every control', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={2} pages={5} onPageChange={onPageChange} disabled showJump />)
  await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
  await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
  expect(screen.getByRole('textbox', { name: 'Page' })).toBeDisabled()
  expect(onPageChange).not.toHaveBeenCalled()
})

test('shows total with the default and a custom formatter', () => {
  const { rerender } = render(
    <Pagination page={1} pages={2} total={1234} onPageChange={() => {}} />,
  )
  expect(screen.getByText('1,234 items')).toHaveAttribute('data-slot', 'pagination-total')
  rerender(
    <Pagination
      page={1}
      pages={2}
      total={3}
      formatTotal={(n) => <b>共 {n} 筆</b>}
      onPageChange={() => {}}
    />,
  )
  expect(screen.getByText('共 3 筆')).toBeInTheDocument()
})

test('labels override the accessible names', () => {
  render(
    <Pagination
      page={2}
      pages={9}
      compact
      onPageChange={() => {}}
      labels={{
        nav: '分頁',
        previous: '上一頁',
        next: '下一頁',
        page: '頁碼',
        of: (n) => `共 ${n} 頁`,
      }}
    />,
  )
  expect(screen.getByRole('navigation', { name: '分頁' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '上一頁' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '下一頁' })).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: '頁碼' })).toBeInTheDocument()
  expect(screen.getByText('共 9 頁')).toBeInTheDocument()
})

test('compact has the arrows and an input, no numbered buttons', () => {
  render(<Pagination page={3} pages={12} compact onPageChange={() => {}} />)
  expect(screen.getByRole('textbox', { name: 'Page' })).toHaveValue('3')
  expect(screen.getByText('of 12')).toBeInTheDocument()
  expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
    'Previous page',
    'Next page',
  ])
})

test('full layout has no input unless showJump', () => {
  const { rerender } = render(<Pagination page={3} pages={12} onPageChange={() => {}} />)
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  rerender(<Pagination page={3} pages={12} showJump onPageChange={() => {}} />)
  expect(screen.getByRole('textbox', { name: 'Page' })).toHaveValue('3')
})

test('Enter jumps to the typed page', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={1} pages={20} compact onPageChange={onPageChange} />)
  const input = screen.getByRole('textbox', { name: 'Page' })
  await userEvent.clear(input)
  await userEvent.type(input, '7{Enter}')
  expect(onPageChange).toHaveBeenCalledExactlyOnceWith(7)
})

test('blur jumps too', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={1} pages={20} compact onPageChange={onPageChange} />)
  const input = screen.getByRole('textbox', { name: 'Page' })
  await userEvent.clear(input)
  await userEvent.type(input, '4')
  await userEvent.tab()
  expect(onPageChange).toHaveBeenCalledExactlyOnceWith(4)
})

test('out-of-range numbers clamp to 1..pages', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={5} pages={20} compact onPageChange={onPageChange} />)
  const input = screen.getByRole('textbox', { name: 'Page' })
  await userEvent.clear(input)
  await userEvent.type(input, '99{Enter}')
  await userEvent.clear(input)
  await userEvent.type(input, '0{Enter}')
  expect(onPageChange.mock.calls).toEqual([[20], [1]])
})

test('invalid or empty text reverts without calling onPageChange', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={5} pages={20} compact onPageChange={onPageChange} />)
  const input = screen.getByRole('textbox', { name: 'Page' })
  await userEvent.clear(input)
  await userEvent.type(input, 'abc{Enter}')
  expect(input).toHaveValue('5')
  await userEvent.clear(input)
  await userEvent.tab()
  expect(input).toHaveValue('5')
  await userEvent.type(input, '-3{Enter}')
  expect(input).toHaveValue('5')
  expect(onPageChange).not.toHaveBeenCalled()
})

test('typing the current page is a no-op and Escape reverts', async () => {
  const onPageChange = vi.fn()
  render(<Pagination page={5} pages={20} compact onPageChange={onPageChange} />)
  const input = screen.getByRole('textbox', { name: 'Page' })
  await userEvent.clear(input)
  await userEvent.type(input, '5{Enter}')
  await userEvent.clear(input)
  await userEvent.type(input, '8{Escape}')
  expect(input).toHaveValue('5')
  await userEvent.tab()
  expect(onPageChange).not.toHaveBeenCalled()
})

test('input follows the page prop', () => {
  const { rerender } = render(<Pagination page={1} pages={9} compact onPageChange={() => {}} />)
  rerender(<Pagination page={6} pages={9} compact onPageChange={() => {}} />)
  expect(screen.getByRole('textbox', { name: 'Page' })).toHaveValue('6')
})

test('size sets button and input heights', () => {
  render(<Pagination page={1} pages={5} size="sm" showJump onPageChange={() => {}} />)
  expect(screen.getByRole('button', { name: 'Next page' })).toHaveClass('h-control-sm')
  expect(
    screen.getByRole('textbox', { name: 'Page' }).closest('[data-slot="input-control"]'),
  ).toHaveClass('h-control-sm')
})

test('getPageHref renders links; plain click pages in place, modified click is left alone', () => {
  const onPageChange = vi.fn()
  render(
    <Pagination
      page={2}
      pages={5}
      onPageChange={onPageChange}
      getPageHref={(p) => `/items?page=${p}`}
    />,
  )
  const link = screen.getByRole('link', { name: 'Page 3' })
  expect(link).toHaveAttribute('href', '/items?page=3')
  expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '/items?page=3')

  expect(fireEvent.click(link)).toBe(false)
  expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3)
  expect(fireEvent.click(link, { ctrlKey: true })).toBe(true)
  expect(onPageChange).toHaveBeenCalledTimes(1)
})

test('with getPageHref the bounds arrows are not links', () => {
  render(<Pagination page={1} pages={5} onPageChange={() => {}} getPageHref={(p) => `#${p}`} />)
  expect(screen.queryByRole('link', { name: 'Previous page' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )
})
