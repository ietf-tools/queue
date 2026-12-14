import { IttyRouter, type IRequest } from 'itty-router'
import { blobs } from './blobs'
import { addNormalizedPath, notFoundResponse, staleWhileRevalidate } from './helpers'
import { rejectBogusPaths, rejectNonOriginPaths } from './request-filter'

// Paths that must always reach origin fresh and never be cached.
const cacheBypassPaths = ['/api/v1/healthcheck.json', '/api/v1/systemcheck.json']

const router = IttyRouter<IRequest, [Env, ExecutionContext]>()

router
  // Junk paths are answered with a 404 here and never reach the routes below or the origin.
  .all('*', rejectBogusPaths)
  .all('*', addNormalizedPath)

  .get('/robots.txt', blobs)
  .get('/sitemap*', blobs)
  .get('/favicon*', blobs)
  .get('/api/v1/queue*', blobs)
  .get('/api/v1/thumbnail*', blobs)
  .get('/api/v1/clusters*', blobs)
  .get('/api/v1/favicon*', blobs)
  .get('/api/v1/final-review*', blobs)

  // Last gate before origin: only paths the Nuxt website serves are forwarded.
  .all('*', rejectNonOriginPaths)

  // Fallback to origin. The site is read-only: GET (and HEAD, rewritten to GET below) only.
  .all('*', async (req: IRequest, _env: Env, ctx: ExecutionContext) => {
    if (req.method !== 'GET') {
      return new Response('405 - Method not allowed', {
        status: 405,
        headers: { 'Content-Type': 'text/plain;charset=utf-8', Allow: 'GET, HEAD' }
      })
    }

    if (cacheBypassPaths.includes(new URL(req.url).pathname)) {
      return fetch(new Request(req.url, { method: 'GET', redirect: 'manual' }))
    }

    return staleWhileRevalidate(
      req,
      ctx,
      { maxAgeSeconds: 60, additionalStaleWhileRevalidateSeconds: 60 },
      { cache: caches.default, fetch: (request) => fetch(request), now: () => Date.now() }
    )
  })

export default {
  /**
   * Routes are registered with `.get()`, which doesn't match HEAD, so HEAD would otherwise skip
   * the blob routes. Route it as GET and drop the body on the way out (RFC 9110).
   */
  fetch: async (request: Request, env: Env, ctx: ExecutionContext): Promise<Response> => {
    const isHead = request.method === 'HEAD'
    const response: Response | undefined = await router.fetch(
      isHead ? new Request(request, { method: 'GET' }) : request,
      env,
      ctx
    )
    if (!response) {
      return notFoundResponse()
    }
    return isHead ? new Response(null, response) : response
  }
}
