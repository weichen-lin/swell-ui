'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'

export default function ToggleGroupVertical() {
  return (
    <ToggleGroup
      type="multiple"
      orientation="vertical"
      aria-label="Notify me about"
      defaultValue={['mentions']}
    >
      <ToggleGroupItem value="mentions">Mentions</ToggleGroupItem>
      <ToggleGroupItem value="replies">Replies</ToggleGroupItem>
      <ToggleGroupItem value="releases">Releases</ToggleGroupItem>
    </ToggleGroup>
  )
}
