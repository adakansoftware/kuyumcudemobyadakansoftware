// Use the store domain even on provider-specific deployment URLs.
export function resolveSiteOrigin(siteUrl?: string): string {
  const value = siteUrl?.trim() || 'https://incikuyumculukvan.com'
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password || url.href !== url.origin + '/') {
    throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query or fragment')
  }
  return url.origin
}

export const siteOrigin = resolveSiteOrigin(process.env.SITE_URL)
