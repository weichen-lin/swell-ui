'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'

export default function ToggleGroupDisabled() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup type="single" aria-label="Plan" defaultValue="free">
        <ToggleGroupItem value="free">Free</ToggleGroupItem>
        <ToggleGroupItem value="team">Team</ToggleGroupItem>
        <ToggleGroupItem value="enterprise" disabled>
          Enterprise
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" aria-label="Plan (locked)" defaultValue="free" disabled>
        <ToggleGroupItem value="free">Free</ToggleGroupItem>
        <ToggleGroupItem value="team">Team</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
