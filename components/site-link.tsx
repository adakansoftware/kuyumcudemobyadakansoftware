import NextLink from 'next/link'
import type { ComponentProps } from 'react'

// Cloudflare serves one full RSC document per route, not Next's segment
// prefetch protocol. Request it only on navigation to avoid repeated retries.
export default function SiteLink(props: ComponentProps<typeof NextLink>) {
  return <NextLink {...props} prefetch={false} />
}
