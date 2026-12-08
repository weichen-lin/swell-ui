'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup type="single" aria-label="Layout" defaultValue="list" required>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
    </ToggleGroup>
  )
}
