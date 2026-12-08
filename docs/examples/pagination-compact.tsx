'use client'
import { Pagination } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function PaginationCompact() {
  const [page, setPage] = useState(3)

  return <Pagination compact page={page} pages={48} onPageChange={setPage} total={954} />
}
