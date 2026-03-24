import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const STEPS = [
  'Sign in to your account',
  'Connect to your hospital',
  'Manage patients & workflows',
]

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="dark min-h-screen flex scheme-dark"
    >
      {/* Brand panel — hidden on mobile */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ backgroundColor: 'var(--auth-brand-bg)' }}
      >
        {/* Emerald glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 15% 8%, oklch(0.52 0.18 165 / 0.72) 0%, transparent 62%)',
          }}
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            K
          </span>
          <span className="text-base font-semibold text-white/90">Khanect Omni</span>
        </div>

        {/* Headline + steps */}
        <div className="relative z-10 flex flex-col gap-7">
          <div>
            <h1 className="text-[2rem] font-bold leading-tight text-white">
              Intelligent care,{' '}
              <br />
              simplified.
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/55">
              Complete these easy steps to access
              <br />
              your hospital workspace.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {STEPS.map((label, i) => (
              <div
                key={i}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm',
                  i === 0
                    ? 'bg-white font-medium text-zinc-900 shadow-sm'
                    : 'bg-white/[0.07] text-white/55'
                )}
              >
                <span
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                    i === 0 ? 'bg-zinc-900/10 text-zinc-900' : 'bg-white/15 text-white/60'
                  )}
                >
                  {i + 1}
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div
        className="flex flex-1 flex-col items-center justify-center p-6 lg:p-16"
        style={{ backgroundColor: 'var(--auth-form-bg)' }}
      >
        <div className="w-full max-w-[360px]">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
              K
            </span>
            <span className="text-base font-semibold text-white">Khanect Omni</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
