import Link from '@/components/site-link'

const listItem = {
  itemScope: true,
  itemType: 'https://schema.org/ListItem',
  itemProp: 'itemListElement',
}

type BreadcrumbItemProps = {
  children: string
  position: number
  href?: string
  current?: boolean
}

export function BreadcrumbItem({ children, position, href, current }: BreadcrumbItemProps) {
  const label = (
    <>
      <span itemProp="name">{children}</span>
      <meta itemProp="position" content={String(position)} />
    </>
  )

  if (!href) return <span {...listItem}>{label}</span>

  return (
    <Link href={href} {...listItem}>
      {label}
      {!current && <link itemProp="item" href={href} />}
    </Link>
  )
}
