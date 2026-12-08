'use client'
import { Pagination } from '@weichenlin/swell-ui'

export default function PaginationDisabled() {
  return <Pagination disabled page={3} pages={10} onPageChange={() => {}} />
}
