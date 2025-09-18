import { useTheme } from 'components'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useMemo } from 'react'

export interface Props {
  onAcitve?: () => void
  href: string
  text: string
}

const ActiveLink: React.FC<Props> = React.memo(({ href, text }) => {
  const theme = useTheme()
  const { pathname } = useRouter()
  const [title, subtitle] = useMemo(() => {
    if (!/[\u4E00-\u9FA5]/.test(text)) return [text, null]
    if (/zeit|ui|ZEIT|geist|Geist|UI/.test(text)) return [text, null]
    return [text.replace(/[^\u4E00-\u9FA5]/g, ''), text.replace(/[^a-zA-Z]/g, '')]
  }, [text])
  const isActive = pathname === href

  return (
    <>
      <Link href={href}>
        <span className={`link ${isActive ? 'active' : ''}`}>
          {title}
          {subtitle && <span>&nbsp;{subtitle}</span>}
        </span>
      </Link>
      <style jsx>{`
        :global(a):has(.link) {
          color: ${theme.palette.foreground};
        }

        .link {
          display: flex;
          align-items: baseline;
          font-size: 1rem;
          padding: calc(${theme.layout.unit} * 0.375) 0;
        }

        .link:hover,
        .link.active {
          font-weight: 600;
        }
      `}</style>
    </>
  )
})

export default ActiveLink
