import type { IRequest } from 'itty-router'
import { notFoundResponse } from './helpers'

/**
 * Junk requests (vulnerability scanners, mangled links) get answered at the edge
 * with a 404 instead of costing an origin round-trip.
 */

const MAX_PATH_LENGTH = 512
const MAX_PATH_SEGMENTS = 10

/**
 * Every character any path on this site is built from (tested against the
 * *decoded* path, so percent-encoded junk is caught too). Uppercase is needed:
 * `/final-review/C123` is a real page.
 */
const ALLOWED_PATH_CHARACTERS = /^[A-Za-z0-9._\-/]*$/

export const isBogusPath = (rawPathname: string): boolean => {
  if (rawPathname.length > MAX_PATH_LENGTH) {
    return true
  }

  let pathname: string
  try {
    pathname = decodeURIComponent(rawPathname)
  } catch {
    return true // malformed percent-encoding
  }

  if (!ALLOWED_PATH_CHARACTERS.test(pathname) || pathname.includes('//')) {
    return true
  }

  const segments = pathname.split('/').filter(Boolean)
  if (segments.length > MAX_PATH_SEGMENTS) {
    return true
  }

  return segments.some((segment) => segment === '.' || segment === '..')
}

/** `addNormalizedPath` strips the trailing slash, so the homepage is an empty string. */
const HOME_PATH = ''

/**
 * The paths the Nuxt origin serves, matched as an exact path or a parent of one
 * (`/about` and `/about/contact` pass, `/aboutus` does not).
 *
 * Everything under `/api/v1/` except the health checks is served from R2 by the
 * routes in `index.ts`, so it never needs to reach origin.
 *
 * Adding a top-level page to the website means adding it here too.
 */
const ORIGIN_PATHS = [
  '/about',
  '/clusters',
  '/cluster', // redirects to /clusters/
  '/final-review',
  '/queue', // redirects to /
  '/queue.xml', // redirects to /api/v1/queue.xml
  '/_nuxt', // build assets
  '/__nuxt_content', // Nuxt Content client-side data
  '/api/v1/healthcheck.json',
  '/api/v1/systemcheck.json'
]

export const isOriginPath = (normalizedPath: string): boolean => {
  const path = normalizedPath.toLowerCase()
  return (
    path === HOME_PATH || ORIGIN_PATHS.some((originPath) => path === originPath || path.startsWith(`${originPath}/`))
  )
}

/** Runs first, before any other route looks at the path. */
export const rejectBogusPaths = (req: IRequest): Response | undefined => {
  if (isBogusPath(new URL(req.url).pathname)) {
    return notFoundResponse()
  }
}

/** Reads `req.normalizedPath`, so must run after `addNormalizedPath`. */
export const rejectNonOriginPaths = (req: IRequest): Response | undefined => {
  if (!isOriginPath(req.normalizedPath)) {
    return notFoundResponse()
  }
}
