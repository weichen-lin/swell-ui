'use client'
import { ToggleGroup, ToggleGroupItem } from '@weichenlin/swell-ui'
import { useState } from 'react'

const presets = [
  { value: '25', label: '25 + 5' },
  { value: '50', label: '50 + 10' },
  { value: 'custom', label: 'Custom' },
]

export default function ToggleGroupPresets() {
  const [preset, setPreset] = useState<string | null>('25')

  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup
        type="single"
        required
        aria-label="Focus timer preset"
        value={preset}
        onValueChange={setPreset}
      >
        {presets.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value}>
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-sm text-fg-muted">Selected: {preset}</p>
    </div>
  )
}
