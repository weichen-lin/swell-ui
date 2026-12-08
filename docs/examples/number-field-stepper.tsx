'use client'
import { NumberField } from '@weichenlin/swell-ui'

export default function NumberFieldStepper() {
  return (
    <div className="w-full max-w-xs">
      <NumberField label="Replicas" stepper defaultValue={3} min={1} max={10} />
    </div>
  )
}
