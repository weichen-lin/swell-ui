'use client'
import { NumberField } from '@weichenlin/swell-ui'

export default function NumberFieldStates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <NumberField
        label="Duration"
        defaultValue={99}
        max={60}
        stepper
        error="Must be at most 60."
      />
      <NumberField label="Disabled" defaultValue={5} stepper disabled />
      <NumberField label="Read only" defaultValue={5} stepper readOnly />
    </div>
  )
}
