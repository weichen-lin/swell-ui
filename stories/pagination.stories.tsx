import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Pagination, type PaginationProps } from '../src/components/pagination'

type Args = Omit<PaginationProps, 'page' | 'onPageChange'>

const meta = {
  title: 'UI/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Controlled paging: previous / next with numbered pages (first, last and the current',
          "page's neighbours, an ellipsis for each gap), or `compact` with a page input and",
          '"of N". Typing a number and pressing Enter or leaving the field jumps there, clamped to',
          '1..pages; text that is not a number reverts. `getPageHref` renders real links.',
        ].join(' '),
      },
    },
  },
  args: { pages: 20, total: 398, size: 'md', compact: false, showJump: false, disabled: false },
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md'] },
    page: { control: false },
    onPageChange: { control: false },
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<Args>

function Controlled({
  initial = 1,
  ...props
}: Partial<Args> & { initial?: number; pages: number }) {
  const [page, setPage] = useState(initial)
  return <Pagination {...props} page={page} onPageChange={setPage} />
}

export const Playground: Story = {
  render: (args) => <Controlled {...args} initial={5} />,
}

/** Previous, a page input with "of N", next. Fits narrow spaces and very long page counts. */
export const Compact: Story = {
  args: { compact: true, pages: 480, total: 9593 },
  render: (args) => <Controlled {...args} initial={3} />,
}

/** The numbered buttons plus the page input, for long lists. */
export const WithJump: Story = {
  args: { showJump: true, pages: 120 },
  render: (args) => <Controlled {...args} initial={12} />,
}

/** Two sizes, matching Button and Input heights. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-6">
      <Controlled {...args} size="sm" initial={4} showJump />
      <Controlled {...args} size="md" initial={4} showJump />
    </div>
  ),
}

/** Page ranges at the edges and the middle keep the same number of slots. */
export const Positions: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Controlled {...args} initial={1} />
      <Controlled {...args} initial={10} />
      <Controlled {...args} initial={20} />
    </div>
  ),
}

/** Few pages: no ellipsis. One page: both arrows are disabled. */
export const FewPages: Story = {
  args: { total: undefined },
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Controlled {...args} pages={5} initial={2} />
      <Controlled {...args} pages={1} />
    </div>
  ),
}

/** Every page is a real `<a href>`: copyable, openable in a new tab. A plain click pages in place. */
export const Links: Story = {
  render: (args) => (
    <Controlled {...args} initial={2} pages={8} getPageHref={(p) => `#page-${p}`} />
  ),
}

export const Disabled: Story = {
  args: { disabled: true, showJump: true },
  render: (args) => <Controlled {...args} initial={3} />,
}

/** `labels` and `formatTotal` translate every string. */
export const Translated: Story = {
  args: { compact: true, pages: 15, total: 298 },
  render: (args) => (
    <Controlled
      {...args}
      initial={2}
      formatTotal={(n) => `共 ${n} 筆`}
      labels={{
        nav: '分頁',
        previous: '上一頁',
        next: '下一頁',
        page: '頁碼',
        of: (pages) => `／ ${pages} 頁`,
      }}
    />
  ),
}
