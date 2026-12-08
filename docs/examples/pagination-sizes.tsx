'use client'
import { Pagination } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function PaginationSizes() {
  const [page, setPage] = useState(1)

  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination size="sm" page={page} pages={9} onPageChange={setPage} />
      <Pagination size="md" page={page} pages={9} onPageChange={setPage} />
    </div>
  )
}
