'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'

export default function ToggleGroupSizes() {
  return (
    <div className="flex flex-col items-start gap-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ToggleGroup
          key={size}
          type="single"
          size={size}
          aria-label={`Range, ${size}`}
          defaultValue="week"
          required
        >
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  )
}
