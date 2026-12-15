import { fileURLToPath } from 'node:url'

const basePolicy = [
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src-attr 'none'",
]

// The static build adds a second, per-document CSP with exact script hashes.
// Dynamic errors still need Next's inline bootstrap. Keep HMR unrestricted.
const productionPolicy = [
  "default-src 'none'",
  ...basePolicy,
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' https://images.unsplash.com",
  "connect-src 'self'",
  "worker-src 'none'",
  "frame-src 'none'",
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NODE_ENV === 'production' && {
    adapterPath: fileURLToPath(new URL('./scripts/build-adapter.mjs', import.meta.url)),
  }),
  poweredByHeader: false,
  experimental: {
    sri: { algorithm: 'sha384' },
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    const production = process.env.NODE_ENV === 'production'
    const policy = production ? productionPolicy : basePolicy
    const headers = [
      { key: 'Content-Security-Policy', value: policy.join('; ') },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=()' },
    ]
    if (production) {
      headers.push({ key: 'Strict-Transport-Security', value: 'max-age=63072000' })
    }
    const svgPolicy = [
      ...basePolicy,
      "default-src 'none'",
      "script-src 'none'",
      "style-src 'unsafe-inline'",
    ].join('; ')
    return [
      { source: '/:path*', headers },
      ...['/icon.svg', '/placeholder.svg', '/placeholder-logo.svg'].map(source => ({
        source,
        headers: [{ key: 'Content-Security-Policy', value: svgPolicy }],
      })),
    ]
  },
}

export default nextConfig
