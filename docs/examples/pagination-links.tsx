'use client'
import { Pagination } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function PaginationLinks() {
  const [page, setPage] = useState(2)

  return (
    <Pagination page={page} pages={6} onPageChange={setPage} getPageHref={(p) => `#page-${p}`} />
  )
}
