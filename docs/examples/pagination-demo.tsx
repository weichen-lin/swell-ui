'use client'
import { Pagination } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function PaginationDemo() {
  const [page, setPage] = useState(5)

  return <Pagination page={page} pages={20} onPageChange={setPage} total={398} />
}
