'use client'
import { NumberField } from '@weichenlin/swell-ui'

export default function NumberFieldDemo() {
  return (
    <div className="w-full max-w-xs">
      <NumberField label="Duration" defaultValue={15} min={0} max={120} end="min" />
    </div>
  )
}
