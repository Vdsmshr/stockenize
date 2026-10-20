import { useState } from 'react'
import type { ImgHTMLAttributes } from 'react'

export interface ProfileAvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'onError'> {
  src?: string
  alt: string
  initials?: string
  size?: 'small' | 'default' | 'large'
  verified?: boolean
}

const sizes = { small: 'size-7 text-label-mono-sm', default: 'size-8 text-label-mono', large: 'size-12 text-body-md' }

/** Circular profile portrait from the dashboard and checkout headers. */
export function ProfileAvatar({ src, alt, initials = '?', size = 'default', verified = false, className = '', ...props }: ProfileAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  return (
    <span className={`relative inline-flex shrink-0 ${sizes[size]} ${className}`}>
      {src && failedSrc !== src ? (
        <img {...props} src={src} alt={alt} onError={() => setFailedSrc(src)} className="size-full rounded-full object-cover ring-1 ring-border-brand" />
      ) : (
        <span role="img" aria-label={alt} className="flex size-full items-center justify-center rounded-full bg-primary-fixed font-mono font-semibold text-primary">{initials}</span>
      )}
      {verified && <span role="img" aria-label="Verified" className="absolute bottom-0 right-0 size-2 rounded-full bg-positive ring-2 ring-surface-container-lowest" />}
    </span>
  )
}
