'use client'

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const CONTROL_CLASSES =
  'w-full rounded-[var(--radius-control)] border border-hairline bg-surface px-3 text-sm text-ink ' +
  'placeholder:text-ink-3 transition-colors duration-150 ' +
  'hover:border-hairline-strong focus:border-accent focus:outline-none ' +
  'focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-3'

const INVALID_CLASSES = 'border-urgent focus:border-urgent focus:ring-urgent/20'

/** A labelled form field with an optional hint and error message. */
export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
  htmlFor,
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
  className?: string
  htmlFor?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-ink-2"
      >
        {label}
        {required ? <span className="ml-0.5 text-urgent">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-urgent" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-3">{hint}</p>
      ) : null}
    </div>
  )
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        CONTROL_CLASSES,
        'h-9',
        invalid && INVALID_CLASSES,
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, rows = 4, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        CONTROL_CLASSES,
        'resize-y py-2 leading-relaxed',
        invalid && INVALID_CLASSES,
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
})

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, invalid, children, ...props },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          CONTROL_CLASSES,
          'h-9 cursor-pointer appearance-none pr-8',
          invalid && INVALID_CLASSES,
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-3"
        strokeWidth={1.75}
        aria-hidden
      />
    </div>
  )
})

/** A native checkbox styled to match the design system. */
export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  const id = useId()
  return (
    <label
      htmlFor={props.id ?? id}
      className={cn('inline-flex cursor-pointer items-center gap-2 text-sm text-ink-2', className)}
    >
      <input
        type="checkbox"
        className="h-4 w-4 shrink-0 cursor-pointer rounded border-hairline-strong accent-[var(--color-accent)]"
        {...props}
      />
      {label}
    </label>
  )
}
