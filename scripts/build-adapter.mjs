import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

// Compose with the deployment platform. It must receive the protected files
// before it copies the prerendered output into its own deployment directory.
const upstream = process.env.NEXT_ADAPTER_PATH
const platform = upstream
  ? (await import(pathToFileURL(createRequire(import.meta.url).resolve(upstream)).href)).default
  : {}

export default {
  ...platform,
  name: platform.name ? 'Static integrity + ' + platform.name : 'Static integrity',
  async onBuildComplete(context) {
    const { hardenStatic } = await import('./harden-static.mjs')
    hardenStatic(context)
    await platform.onBuildComplete?.(context)
  },
}
