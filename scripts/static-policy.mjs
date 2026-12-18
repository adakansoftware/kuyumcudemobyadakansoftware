import { createHash } from 'node:crypto'
import { parse } from 'parse5'

export function integrity(bytes) {
  return 'sha384-' + createHash('sha384').update(bytes).digest('base64')
}

// These are the data-only bootstrap calls emitted by our pinned Next/Turbopack
// build. Review new formats before granting a CSP hash to a new inline script.
const bootstrap = '(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push('
const flight = 'self.__next_f.push('
const scriptUrlAttributes = new Set(['href', 'src', 'action', 'formaction'])

// Next can append a deployment token to asset URLs. The manifest keys are
// unversioned paths, while browser requests must keep the original token.
function assetHash(assets, url) {
  const hash = assets.get(url?.replace(/\?dpl=[A-Za-z0-9_-]+$/, ''))
  if (!hash) throw new Error('Script or stylesheet missing from Next.js integrity manifest')
  return hash
}

function checkInlineScript(source, assets) {
  if (source === '(self.__next_f=self.__next_f||[]).push([0])') return
  if (source.startsWith(flight) && source.endsWith(')')) {
    const data = JSON.parse(source.slice(flight.length, -1))
    if (Array.isArray(data) && data[0] === 1 && typeof data[1] === 'string' && data.length === 2) return
  }
  if (source.startsWith(bootstrap) && source.endsWith(');')) {
    const { otherChunks, runtimeModuleIds } = JSON.parse(source.slice(bootstrap.length, -2))
    if (Array.isArray(otherChunks) && otherChunks.every(chunk => assets.has('/_next/' + chunk)) &&
        Array.isArray(runtimeModuleIds) && runtimeModuleIds.every(Number.isSafeInteger)) return
  }
  throw new Error('Unrecognized inline script. Review the generated HTML before publishing.')
}

// Insert attributes using source offsets. Serializing the document again can
// change React's hydration markers, whitespace and the bytes covered by CSP.
export function prepareDocument(html, assets) {
  const document = parse(html, { sourceCodeLocationInfo: true })
  const root = document.childNodes.find(node => node.tagName === 'html')
  const head = root?.childNodes.find(node => node.tagName === 'head')
  const start = head?.sourceCodeLocation?.startTag.endOffset
  const end = head?.sourceCodeLocation?.endTag?.startOffset
  if (!start || !end) throw new Error('Missing explicit document head')

  const scripts = new Set()
  const chunks = new Set()
  const styles = new Set()
  const edits = []
  function visit(node) {
    for (const { name, value } of node.attrs ?? []) {
      if (name.startsWith('on')) throw new Error('Unexpected inline event handler in generated HTML')
      if (scriptUrlAttributes.has(name) && /^javascript:/i.test(value.replace(/[\t\n\r]/g, '').trimStart())) {
        throw new Error('Unexpected JavaScript URL in generated HTML')
      }
    }
    const tag = node.tagName
    if (tag === 'script' || tag === 'link' || tag === 'style' || tag === 'meta') {
      const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]))
      const loc = node.sourceCodeLocation
      if (attrs['http-equiv']?.toLowerCase() === 'content-security-policy') {
        throw new Error('Unexpected existing CSP in generated HTML')
      }
      const linked = tag === 'link' && (attrs.rel === 'stylesheet' ||
        (attrs.rel === 'preload' && ['script', 'style'].includes(attrs.as)))
      if ((tag === 'script' && attrs.src !== undefined) || linked) {
        const url = linked ? attrs.href : attrs.src
        const expected = assetHash(assets, url)
        if (tag === 'script' && attrs.nomodule === undefined) chunks.add(url)
        if (attrs.integrity === undefined) {
          edits.push([loc.startTag.startOffset + tag.length + 1, ' integrity="' + expected + '"'])
        } else if (attrs.integrity !== expected) {
          throw new Error('Incorrect integrity attribute for ' + url)
        }
      } else if (tag === 'script' || tag === 'style') {
        const source = node.childNodes.map(child => child.value).join('')
        if (tag === 'script') checkInlineScript(source, assets)
        const hashes = tag === 'script' ? scripts : styles
        hashes.add("'" + integrity(source) + "'")
      }
    }
    node.childNodes?.forEach(visit)
  }
  visit(document)
  if (!scripts.size) throw new Error('Expected an App Router document')
  // Browsers enforce this per-page policy in addition to the HTTP headers.
  const policy = [
    ["script-src 'self'", ...scripts].join(' '),
    ["style-src-elem 'self'", ...styles].join(' '),
  ].join('; ')
  edits.push([start, '<meta http-equiv="Content-Security-Policy" content="' + policy + '"/>'])
  return { chunks, render }

  function render(navigationChunks = []) {
    // Turbopack inserts unsigned script elements during route prefetch. Register
    // the storefront's small route chunks with SRI before client navigation.
    const missing = [...navigationChunks].filter(url => !chunks.has(url))
    const preload = missing.map(url =>
      '<script async="" fetchpriority="low" src="' + url + '" integrity="' + assetHash(assets, url) + '"></script>'
    ).join('')
    const changes = [...edits, [end, preload]]
    let result = html
    for (const [offset, text] of changes.sort(([a], [b]) => b - a)) {
      result = result.slice(0, offset) + text + result.slice(offset)
    }
    return result
  }
}
