'use client'
import { Pagination } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function PaginationJump() {
  const [page, setPage] = useState(12)

  return <Pagination showJump page={page} pages={80} onPageChange={setPage} total={1590} />
}
