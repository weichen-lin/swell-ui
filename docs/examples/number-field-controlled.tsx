'use client'
import { NumberField } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function NumberFieldControlled() {
  const [minutes, setMinutes] = useState<number | null>(30)

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <NumberField
        label="Minutes"
        value={minutes}
        onValueChange={setMinutes}
        min={0}
        max={60}
        step={5}
        stepper
      />
      <p className="m-0 text-sm text-fg-muted">Value: {minutes === null ? 'empty' : minutes}</p>
    </div>
  )
}
