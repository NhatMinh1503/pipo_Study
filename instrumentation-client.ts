import { z } from "zod";

// Runs in the browser before any app module (Next.js instrumentation-client).
//
// The Content Security Policy allows no eval (lib/security/headers.ts). Zod's fast object
// parser compiles code with `new Function`, and Zod decides whether to use it when a schema
// is created, by probing `new Function("")`: a strict CSP reports that probe as a violation
// on every page, even though Zod then falls back. `jitless` keeps the plain parser and skips
// the probe. The server (no CSP) keeps the compiled parser.
z.config({ jitless: true });
