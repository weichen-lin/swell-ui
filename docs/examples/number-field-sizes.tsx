'use client'
import { NumberField } from '@weichenlin/swell-ui'

export default function NumberFieldSizes() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <NumberField size="sm" label="Small" stepper defaultValue={1} />
      <NumberField size="md" label="Medium" stepper defaultValue={2} />
      <NumberField size="lg" label="Large" stepper defaultValue={3} />
    </div>
  )
}
