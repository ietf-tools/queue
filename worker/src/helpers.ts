import type { IRequest } from 'itty-router'

/**
 * Create blob object response
 */
export function createBlobResponse(
  object: R2ObjectBody,
  contentType: string,
  canonicalUrl?: string
) {
  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('etag', object.httpEtag)
  headers.set('Cf-R2-Served', '1')
  headers.set('Access-Control-Allow-Origin', '*')
  headers.set('Content-Encoding', 'gzip')
  if (contentType) {
    headers.set('Content-Type', contentType)
  }
  if (canonicalUrl) {
    const formattedCanonicalUrl = formatCanonicalHeader(canonicalUrl)
    if (formattedCanonicalUrl) {
      headers.set('Link', formattedCanonicalUrl)
    }
  }

  return new Response(object.body, {
    headers
  })
}

function formatCanonicalHeader(url: string) {
  try {
    const validatedUrl = new URL(url).toString() // can throw on invalid urls, which is preferable over adding an http header that might exploit some syntax quirk
    // canonical header is surrounded by '<' and '>' chars, so characters must be escaped.
    // encodeURI handles spaces, special characters, but not / : ? = &, so protocol prefix is left
    // untouched
    const encodedUrl = encodeURI(validatedUrl)
      .replace(/</g, '%3C') // manually replace < and > just in case they are in the URL string
      .replace(/>/g, '%3E')

    return `<${encodedUrl}>; rel="canonical"`
  } catch {
    return undefined
  }
}

export function notFoundResponse() {
  return new Response('404 - Not found', { status: 404, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
}

export function addNormalizedPath(req: IRequest, ..._args: unknown[]): void {
  const url = new URL(req.url)
  req.normalizedPath = decodeURIComponent(url.pathname.endsWith('/') ? url.pathname.slice(0, -1) : url.pathname)
}

const SWR_STORED_AT_MS_HEADER = 'x-swr-stored-at-ms'

type StaleWhileRevalidateOptions = {
  maxAgeSeconds: number
  additionalStaleWhileRevalidateSeconds: number
}

/** Injectable collaborators, so this can be tested without the runtime globals. */
type StaleWhileRevalidateDeps = {
  cache: Pick<Cache, 'match' | 'put'>
  fetch: (request: Request) => Promise<Response>
  now: () => number
}

function withBrowserSwrHeaders(
  resp: Response,
  { maxAgeSeconds, additionalStaleWhileRevalidateSeconds }: StaleWhileRevalidateOptions
): Response {
  const out = new Response(resp.body, resp)
  out.headers.set(
    'Cache-Control',
    `public, max-age=${maxAgeSeconds}, stale-while-revalidate=${additionalStaleWhileRevalidateSeconds}`
  )
  out.headers.delete(SWR_STORED_AT_MS_HEADER) // internal bookkeeping
  return out
}

const CACHEABLE_REDIRECTS = new Set([301, 302, 307, 308])

/** 2xx, 404s and redirects are cached. 5xx and other errors never are. */
const isCacheable = (resp: Response) => resp.ok || resp.status === 404 || CACHEABLE_REDIRECTS.has(resp.status)

/**
 * Stale-while-revalidate over the Workers Cache API (which ignores the directive itself).
 * - Fresh (age <= maxAgeSeconds): served from cache.
 * - Stale (up to maxAge + additionalStaleWhileRevalidate): served from cache, refreshed in the background.
 * - Miss / expired: fetched from origin, then cached.
 *
 * The request to origin is rebuilt from the URL alone: no client headers (Cookie / Authorization
 * could cache a per-user response under the shared key; Range gives an uncacheable 206; conditionals
 * give a 304) and no query string (the website doesn't vary server rendering by it, so this also
 * collapses cache-busting floods onto one entry). `redirect: 'manual'` lets redirects be cached.
 */
export async function staleWhileRevalidate(
  req: Request,
  ctx: Pick<ExecutionContext, 'waitUntil'>,
  options: StaleWhileRevalidateOptions,
  { cache, fetch, now }: StaleWhileRevalidateDeps
): Promise<Response> {
  const { maxAgeSeconds, additionalStaleWhileRevalidateSeconds } = options
  const totalTtlSeconds = maxAgeSeconds + additionalStaleWhileRevalidateSeconds

  const normalizedUrl = new URL(req.url)
  normalizedUrl.search = ''
  const cacheKey = new Request(normalizedUrl.toString(), { method: 'GET' })
  const originRequest = new Request(normalizedUrl.toString(), { method: 'GET', redirect: 'manual' })

  const revalidate = async (): Promise<Response> => {
    const fresh = await fetch(originRequest)
    if (!isCacheable(fresh)) {
      return fresh
    }
    const stored = new Response(fresh.body, fresh)
    stored.headers.set(SWR_STORED_AT_MS_HEADER, now().toString())
    stored.headers.delete('set-cookie') // never cache a per-user cookie under a shared key
    stored.headers.set('Cache-Control', `public, max-age=${totalTtlSeconds}`)
    await cache.put(cacheKey, stored.clone())
    return stored
  }

  const cached = await cache.match(cacheKey)
  if (cached) {
    const storedAtMs = Number(cached.headers.get(SWR_STORED_AT_MS_HEADER) ?? 0)
    const ageSeconds = (now() - storedAtMs) / 1000

    if (ageSeconds > maxAgeSeconds && ageSeconds <= totalTtlSeconds) {
      ctx.waitUntil(revalidate())
    }
    if (ageSeconds <= totalTtlSeconds) {
      return withBrowserSwrHeaders(cached, options)
    }
  }

  const fresh = await revalidate()
  return isCacheable(fresh) ? withBrowserSwrHeaders(fresh, options) : fresh
}
