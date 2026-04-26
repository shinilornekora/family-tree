import type { HTMLAttributes, PropsWithChildren } from 'react'

type Props = PropsWithChildren<HTMLAttributes<HTMLElement>>

export function NeumorphCard({ children, className = '', ...rest }: Props) {
  return (
    <section className={`neumorph-card ${className}`.trim()} {...rest}>
      {children}
    </section>
  )
}
