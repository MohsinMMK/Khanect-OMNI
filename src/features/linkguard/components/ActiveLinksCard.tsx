import { Check, Copy, MoreVertical, MousePointer2 } from 'lucide-react'

import type { LinkguardLink } from './types'

interface ActiveLinksCardProps {
  links: LinkguardLink[]
}

export function ActiveLinksCard({ links }: ActiveLinksCardProps) {
  return (
    <section className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 shadow-soft">
      <header className="flex items-center justify-between border-b border-sidebar-border px-6 py-4">
        <h2 className="text-xl font-semibold leading-none tracking-tight text-sidebar-foreground md:text-[29px]">
          Active Links
        </h2>
        <p className="text-sm text-sidebar-foreground/60">
          <span className="mr-1.5 text-2xl font-semibold leading-none text-sidebar-foreground md:text-[28px]">
            {links.length}
          </span>
          Active Links
        </p>
      </header>

      <div className="divide-y divide-sidebar-border">
        {links.map((link) => (
          <article
            key={link.shortUrl}
            className="grid items-center gap-4 px-6 py-6 lg:grid-cols-[minmax(0,1.2fr)_220px_220px_36px] lg:gap-6"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="font-mono text-lg font-bold leading-none tracking-tight text-sidebar-foreground md:text-[28px]">
                  {link.shortUrl}
                </p>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent/30 text-accent">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <button
                  className="text-sidebar-foreground/45 transition-colors hover:text-sidebar-foreground"
                  type="button"
                >
                  <Copy className="h-4 w-4" />
                  <span className="sr-only">Copy link</span>
                </button>
              </div>
              <p className="mt-3 text-[14px] text-sidebar-foreground/55">→ {link.targetUrl}</p>
            </div>

            <p className="text-[14px] text-sidebar-foreground/55">{link.date}</p>

            <div className="inline-flex w-fit items-center gap-2 rounded-[10px] border border-sidebar-border px-3 py-1.5 text-sidebar-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              <span className="text-[15px] font-medium leading-none">{link.clicks} clicks</span>
              <MousePointer2 className="h-3.5 w-3.5 text-sidebar-foreground/70" />
            </div>

            <button
              className="text-sidebar-foreground/45 transition-colors hover:text-sidebar-foreground"
              type="button"
            >
              <MoreVertical className="h-5 w-5" />
              <span className="sr-only">Open actions</span>
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
