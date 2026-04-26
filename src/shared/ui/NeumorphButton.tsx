import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'

type Props = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    pressed?: boolean
  }
>

export function NeumorphButton({ children, className = '', pressed = false, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`neu-button ${pressed ? 'is-pressed' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  )
}
