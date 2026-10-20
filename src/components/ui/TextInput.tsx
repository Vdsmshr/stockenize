import { useId, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Button, Icon } from './Button'

export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'prefix'> {
  label: string
  labelAccessory?: ReactNode
  leadingIcon?: ReactNode
  trailingAccessory?: ReactNode
  helperText?: string
  error?: string
  status?: 'default' | 'success' | 'error'
  variant?: 'tinted' | 'surface'
  allowPasswordToggle?: boolean
  containerClassName?: string
}

/** Labeled credential/profile field; includes the login password visibility state. */
export function TextInput({ label, labelAccessory, leadingIcon, trailingAccessory, helperText, error, status = 'default', variant = 'tinted', allowPasswordToggle = true, containerClassName = '', className = '', id, type = 'text', disabled, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...props }: TextInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const [passwordVisible, setPasswordVisible] = useState(false)
  const hasError = Boolean(error) || status === 'error' || invalid === true || invalid === 'true'
  const message = error || helperText
  return (
    <div className={`flex min-w-0 flex-col gap-space-sm ${containerClassName}`}>
      <div className="flex items-center justify-between gap-space-sm">
        <label htmlFor={inputId} className="font-body-sm text-body-sm text-on-surface">{label}</label>
        {labelAccessory}
      </div>
      <div className={`flex min-w-0 items-center gap-space-sm rounded-md border px-3 transition focus-within:ring-2 ${hasError ? 'border-error focus-within:ring-error/20' : 'border-transparent focus-within:border-primary focus-within:ring-focus-ring'} ${variant === 'tinted' ? 'bg-surface-container-low' : 'bg-surface-container-lowest'} ${disabled ? 'opacity-50' : ''}`}>
        {leadingIcon && <span className="flex shrink-0 text-outline">{leadingIcon}</span>}
        <input {...props} id={inputId} type={type === 'password' && passwordVisible ? 'text' : type} disabled={disabled}
          aria-invalid={hasError || undefined} aria-describedby={[describedBy, message ? messageId : undefined].filter(Boolean).join(' ') || undefined}
          className={`min-h-12 w-full min-w-0 flex-1 bg-transparent py-3 font-body-md text-body-md text-on-surface outline-none placeholder:text-outline disabled:cursor-not-allowed ${className}`} />
        {status === 'success' && !hasError && <span className="flex text-positive"><Icon name="check_circle" /><span className="sr-only">Valid</span></span>}
        {trailingAccessory}
        {type === 'password' && allowPasswordToggle && <Button variant="ghost" size="icon" disabled={disabled} aria-label={passwordVisible ? 'Hide password' : 'Show password'} aria-controls={inputId} pressed={passwordVisible} onClick={() => setPasswordVisible(visible => !visible)}><Icon name={passwordVisible ? 'visibility_off' : 'visibility'} /></Button>}
      </div>
      {message && <p id={messageId} role={hasError ? 'alert' : undefined} className={`font-body-sm text-body-sm ${hasError ? 'text-error' : 'text-on-surface-variant'}`}>{message}</p>}
    </div>
  )
}
