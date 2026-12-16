// Use the linked production domain even when building a branch preview.
// SITE_URL can pin one preferred HTTPS origin if the store has several domains.
export function resolveSiteOrigin(siteUrl?: string, productionHost?: string): string {
  const host = productionHost?.trim() || 'kuyumcudemobyadakansoftware.vercel.app'
  const value = siteUrl?.trim() || `https://${host}`
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password || url.href !== url.origin + '/') {
    throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query or fragment')
  }
  return url.origin
}

export const siteOrigin = resolveSiteOrigin(process.env.SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL)
