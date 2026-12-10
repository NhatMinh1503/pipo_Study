/**
 * Response headers that harden every page; next.config.ts sends them with `headers()`.
 *
 * Imported by next.config.ts with a relative path, so this file must not use the "@/" alias
 * or import anything outside the standard library.
 *
 * The Content Security Policy has two modes. The directives nothing in the app can trip
 * over (who may frame the app, <base>, plugins, where forms post) are always enforced. The
 * full policy is enforced too (`enforceFullPolicy`), proven by the CSP guard every E2E spec
 * runs with (e2e/fixtures.ts); switching it off sends the full policy as Report-Only, so a
 * forgotten source is logged in the console instead of breaking a page.
 */

export interface SecurityHeaderOptions {
  /** NEXT_PUBLIC_SUPABASE_URL: the browser calls it over HTTP(S) and Realtime over WebSocket. */
  supabaseUrl: string;
  /** `next dev`: React needs eval there and the dev server pushes updates over a WebSocket. */
  dev: boolean;
  /** Vercel preview deployments load the Vercel toolbar from vercel.live. */
  preview: boolean;
  /** Enforce the full policy instead of only reporting it. */
  enforceFullPolicy: boolean;
}

export interface Header {
  key: string;
  value: string;
}

type Directives = Record<string, readonly string[]>;

const VERCEL_LIVE = "https://vercel.live";

/** Safe for every page: no part of the app frames itself, uses <base>, plugins or foreign forms. */
const ALWAYS_ENFORCED: Directives = {
  "frame-ancestors": ["'none'"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
  "form-action": ["'self'"],
};

/** HTTPS and WebSocket origins of the Supabase project the browser talks to. */
export function supabaseOrigins(supabaseUrl: string): { http: string; ws: string } {
  const url = new URL(supabaseUrl);
  const wsProtocol = url.protocol === "https:" ? "wss:" : "ws:";
  return { http: url.origin, ws: `${wsProtocol}//${url.host}` };
}

function fullDirectives({ supabaseUrl, dev, preview }: SecurityHeaderOptions): Directives {
  const supabase = supabaseOrigins(supabaseUrl);
  const toolbar = preview ? [VERCEL_LIVE] : [];
  return {
    "default-src": ["'self'"],
    // Next.js streams page data in inline scripts; meshopt decodes the models with WebAssembly
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      "'wasm-unsafe-eval'",
      ...(dev ? ["'unsafe-eval'"] : []),
      ...toolbar,
    ],
    "style-src": ["'self'", "'unsafe-inline'", ...toolbar],
    // three.js decodes model textures into blob: URLs; avatars live in Supabase Storage
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      supabase.http,
      ...(preview ? [VERCEL_LIVE, "https://vercel.com"] : []),
    ],
    "font-src": ["'self'", "data:", ...(preview ? [VERCEL_LIVE, "https://assets.vercel.com"] : [])],
    // three.js also fetch()es those blob: textures (ImageBitmapLoader)
    "connect-src": [
      "'self'",
      "blob:",
      "data:",
      supabase.http,
      supabase.ws,
      ...(dev ? ["ws:"] : []),
      ...(preview ? [VERCEL_LIVE, "wss://ws-us3.pusher.com"] : []),
    ],
    "media-src": ["'self'", "blob:", "data:"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "frame-src": preview ? [VERCEL_LIVE] : ["'none'"],
    ...ALWAYS_ENFORCED,
  };
}

/** Serialises directives in a stable order: `name source source; name source`. */
export function serializePolicy(directives: Directives): string {
  return Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(" "))
    .join("; ");
}

/** The full policy (what is enforced once the rollout is done). */
export function contentSecurityPolicy(options: SecurityHeaderOptions): string {
  return serializePolicy(fullDirectives(options));
}

/** Every security header for one response. */
export function securityHeaders(options: SecurityHeaderOptions): Header[] {
  const full = contentSecurityPolicy(options);
  const csp: Header[] = options.enforceFullPolicy
    ? [{ key: "Content-Security-Policy", value: full }]
    : [
        { key: "Content-Security-Policy", value: serializePolicy(ALWAYS_ENFORCED) },
        { key: "Content-Security-Policy-Report-Only", value: full },
      ];
  return [
    ...csp,
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Only the Pomodoro wake lock is used; nothing may ask for the camera, mic or location
    {
      key: "Permissions-Policy",
      value:
        "camera=(), microphone=(), geolocation=(), payment=(), usb=(), screen-wake-lock=(self)",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    // Browsers ignore this over plain HTTP (local Docker), so it is safe to send everywhere
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  ];
}

/** Lets the browser keep a file for a year: only for URLs that change when the file does. */
export const IMMUTABLE_CACHE: Header = {
  key: "Cache-Control",
  value: "public, max-age=31536000, immutable",
};

/** One entry of next.config `headers()`. */
export interface HeaderRule {
  source: string;
  has?: { type: "query"; key: string }[];
  headers: Header[];
}

/**
 * Year-long caching for the models and pictures loaded with a content hash (`?v=`, see
 * lib/assets/asset-url.ts). Each source names file types instead of a whole folder: in
 * `/garden/:path*` the `*` also allows zero segments, so the /garden page itself was kept
 * in browsers for a year. Requiring `?v` keeps an unversioned URL revalidating.
 */
export function immutableAssetRules(): HeaderRule[] {
  const hashed = [{ type: "query" as const, key: "v" }];
  return [
    { source: "/garden3d/:file(.+\\.(?:glb|webp))", has: hashed, headers: [IMMUTABLE_CACHE] },
    { source: "/garden/:file(.+\\.png)", has: hashed, headers: [IMMUTABLE_CACHE] },
    // shiba.png next to the models is drawn through next/image, which has its own cache
    { source: "/mascot/:file(.+\\.glb)", has: hashed, headers: [IMMUTABLE_CACHE] },
  ];
}
