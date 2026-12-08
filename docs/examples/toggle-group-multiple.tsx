'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function ToggleGroupMultiple() {
  const [formats, setFormats] = useState<string[]>(['bold'])

  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup
        type="multiple"
        aria-label="Text formatting"
        value={formats}
        onValueChange={setFormats}
      >
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-fg-muted">Pressed: {formats.join(', ') || 'none'}</p>
    </div>
  )
}
