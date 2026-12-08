'use client'
import { Pagination } from '@weichenlin/swell-ui'
import { useState } from 'react'

export default function PaginationLabels() {
  const [page, setPage] = useState(2)

  return (
    <Pagination
      compact
      page={page}
      pages={15}
      onPageChange={setPage}
      total={298}
      formatTotal={(n) => `共 ${n} 筆`}
      labels={{
        nav: '分頁',
        previous: '上一頁',
        next: '下一頁',
        page: '頁碼',
        of: (pages) => `／ ${pages} 頁`,
      }}
    />
  )
}
