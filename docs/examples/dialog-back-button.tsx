'use client'
import { Button, Dialog, DialogBody, DialogHeader } from '@weichenlin/swell-ui'
import type { ComponentProps } from 'react'
import { useState } from 'react'

const projects = [
  { id: 'web', name: 'web-app', detail: 'Deployed to prod-tw 2 hours ago.' },
  { id: 'api', name: 'api-server', detail: 'Last deploy failed; the previous revision is live.' },
  { id: 'docs', name: 'docs-site', detail: 'Building the latest revision.' },
]

function ArrowLeftIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  )
}

export default function DialogBackButton() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const project = projects.find((item) => item.id === selected)

  return (
    <>
      <Button
        intent="secondary"
        onClick={() => {
          setSelected(null)
          setOpen(true)
        }}
      >
        Open projects
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        {project ? (
          <>
            <DialogHeader
              title={project.name}
              leading={
                <Button
                  intent="ghost"
                  size="sm"
                  icon={<ArrowLeftIcon />}
                  aria-label="Back to projects"
                  onClick={() => setSelected(null)}
                />
              }
            />
            <DialogBody>
              <p className="m-0">{project.detail}</p>
            </DialogBody>
          </>
        ) : (
          <>
            <DialogHeader title="Projects" description="Pick one to see its latest deploy." />
            <DialogBody>
              <div className="flex flex-col items-start gap-1">
                {projects.map((item) => (
                  <Button key={item.id} intent="ghost" onClick={() => setSelected(item.id)}>
                    {item.name}
                  </Button>
                ))}
              </div>
            </DialogBody>
          </>
        )}
      </Dialog>
    </>
  )
}
