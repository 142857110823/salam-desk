import clsx from 'clsx'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

export type Tone = 'neutral' | 'green' | 'amber' | 'red' | 'teal' | 'sand'

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-black/[0.04] text-ink/70 border-black/[0.06]',
  green: 'bg-[#e4f0e8] text-[#23543e] border-[#c8ded1]',
  amber: 'bg-[#fbf0d9] text-[#7a4d0c] border-[#ecd6a8]',
  red: 'bg-[#f8e4df] text-[#833024] border-[#ecc8bf]',
  teal: 'bg-[#e3efeb] text-[#0e5148] border-[#c5ded7]',
  sand: 'bg-[#efe7d8] text-[#5d5341] border-[#e2d6c0]',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md'

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0e5a50] text-white hover:bg-[#0b4b43] active:bg-[#093d37] disabled:bg-[#9db6b1]',
  secondary:
    'border border-[#d9cfbf] bg-white text-ink hover:bg-[#f6f1e8] active:bg-[#efe7d8] disabled:text-ink/40',
  ghost:
    'text-ink/70 hover:bg-black/[0.04] active:bg-black/[0.07] disabled:text-ink/30',
  danger:
    'border border-[#e2b8ae] bg-[#f8e4df] text-[#833024] hover:bg-[#f3d6cf]',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] rounded-lg',
  md: 'h-10 px-4 text-sm rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e5a50]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f2ea] disabled:cursor-not-allowed',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    />
  )
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#14201c]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={clsx(
          'flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#e2dacd] bg-[#fffdf8] shadow-[0_24px_80px_-24px_rgba(20,32,28,0.45)] sm:rounded-3xl',
          wide ? 'sm:max-w-3xl' : 'sm:max-w-xl',
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#eee6d9] px-5 py-4 sm:px-6">
          <div>
            <h2 id="modal-title" className="text-base font-semibold text-ink">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-[13px] leading-5 text-ink/60">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="rounded-full p-1.5 text-ink/50 transition-colors hover:bg-black/[0.05] hover:text-ink"
          >
            <X size={18} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {children}
        </div>
        {footer ? (
          <footer className="border-t border-[#eee6d9] bg-[#fbf8f2] px-5 py-3 sm:px-6">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  )
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={clsx('block', className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium text-ink/80">{label}</span>
        {hint ? (
          <span className="text-[11px] leading-4 text-ink/45">{hint}</span>
        ) : null}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'w-full rounded-xl border border-[#ded4c4] bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:border-[#0e5a50] focus:outline-none focus:ring-2 focus:ring-[#0e5a50]/15 disabled:bg-[#f4efe6] disabled:text-ink/40'

export function TextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx(inputClass, className)} {...props} />
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={clsx(inputClass, 'pr-8', className)} {...props}>
      {children}
    </select>
  )
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx(inputClass, 'min-h-24 resize-y leading-6', className)}
      {...props}
    />
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d9cfbf] bg-[#fbf8f2] px-6 py-10 text-center">
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-[13px] leading-6 text-ink/55">
        {description}
      </p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  )
}

export function SectionTitle({
  title,
  count,
  description,
  action,
}: {
  title: string
  count?: number
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-[15px] font-semibold tracking-tight text-ink">
            {title}
          </h2>
          {typeof count === 'number' ? (
            <span className="text-[12px] tabular-nums text-ink/40">
              {count}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="mt-0.5 text-[12px] leading-5 text-ink/50">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  )
}
