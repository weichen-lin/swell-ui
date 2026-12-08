'use client'
import { NumberField } from '@weichenlin/swell-ui'

export default function NumberFieldDecimal() {
  return (
    <div className="w-full max-w-xs">
      <NumberField
        label="Rate"
        stepper
        step={0.25}
        min={0}
        defaultValue={1.5}
        end="%"
        helperText="Snaps to the nearest 0.25."
      />
    </div>
  )
}
