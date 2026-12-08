'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'
import type { ComponentProps } from 'react'

export default function ToggleGroupIcons() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ToggleGroup type="single" aria-label="View" defaultValue="list" required>
        <ToggleGroupItem value="list" iconLeft={<ListIcon />}>
          List
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" iconLeft={<GridIcon />}>
          Grid
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" aria-label="Layout" defaultValue="list" required>
        <ToggleGroupItem value="list" icon={<ListIcon />} aria-label="List" />
        <ToggleGroupItem value="grid" icon={<GridIcon />} aria-label="Grid" />
      </ToggleGroup>
    </div>
  )
}

// Any SVG or icon component works; these draw Lucide icons (ISC License).
function ListIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13" />
    </svg>
  )
}

function GridIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  )
}
