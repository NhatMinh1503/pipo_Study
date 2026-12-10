import { buildCustomRoute } from "next/dist/lib/build-custom-route";
import { describe, expect, it } from "vitest";

import {
  contentSecurityPolicy,
  immutableAssetRules,
  securityHeaders,
  serializePolicy,
  supabaseOrigins,
  type SecurityHeaderOptions,
} from "./headers";

const PROD: SecurityHeaderOptions = {
  supabaseUrl: "https://abcdefgh.supabase.co",
  dev: false,
  preview: false,
  enforceFullPolicy: false,
};

function directive(policy: string, name: string): string[] {
  const found = policy
    .split("; ")
    .map((part) => part.split(" "))
    .find(([key]) => key === name);
  return found ? found.slice(1) : [];
}

function header(options: SecurityHeaderOptions, key: string): string | undefined {
  return securityHeaders(options).find((item) => item.key === key)?.value;
}

describe("supabaseOrigins", () => {
  it("uses wss for an https project and ws for a local http one", () => {
    expect(supabaseOrigins("https://abcdefgh.supabase.co")).toEqual({
      http: "https://abcdefgh.supabase.co",
      ws: "wss://abcdefgh.supabase.co",
    });
    expect(supabaseOrigins("http://127.0.0.1:55421")).toEqual({
      http: "http://127.0.0.1:55421",
      ws: "ws://127.0.0.1:55421",
    });
  });

  it("drops any path on the project URL", () => {
    expect(supabaseOrigins("https://abcdefgh.supabase.co/").http).toBe(
      "https://abcdefgh.supabase.co",
    );
  });
});

describe("contentSecurityPolicy", () => {
  it("lets the browser reach Supabase over HTTPS and Realtime over WebSocket", () => {
    const connect = directive(contentSecurityPolicy(PROD), "connect-src");
    expect(connect).toContain("https://abcdefgh.supabase.co");
    expect(connect).toContain("wss://abcdefgh.supabase.co");
  });

  it("allows the blob: textures and WebAssembly three.js needs, but no eval in production", () => {
    const policy = contentSecurityPolicy(PROD);
    expect(directive(policy, "img-src")).toContain("blob:");
    expect(directive(policy, "connect-src")).toContain("blob:");
    expect(directive(policy, "script-src")).toContain("'wasm-unsafe-eval'");
    expect(directive(policy, "script-src")).not.toContain("'unsafe-eval'");
  });

  it("adds eval and the dev WebSocket only for next dev", () => {
    const policy = contentSecurityPolicy({ ...PROD, dev: true });
    expect(directive(policy, "script-src")).toContain("'unsafe-eval'");
    expect(directive(policy, "connect-src")).toContain("ws:");
  });

  it("admits the Vercel toolbar on preview deployments only", () => {
    expect(contentSecurityPolicy(PROD)).not.toContain("vercel.live");
    const preview = contentSecurityPolicy({ ...PROD, preview: true });
    expect(directive(preview, "script-src")).toContain("https://vercel.live");
    expect(directive(preview, "frame-src")).toEqual(["https://vercel.live"]);
  });

  it("never lets another site frame the app", () => {
    expect(directive(contentSecurityPolicy(PROD), "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(contentSecurityPolicy(PROD), "frame-src")).toEqual(["'none'"]);
  });
});

describe("securityHeaders", () => {
  it("enforces the safe directives and reports the full policy during the rollout", () => {
    const enforced = header(PROD, "Content-Security-Policy");
    expect(enforced).toBe(
      "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
    );
    expect(header(PROD, "Content-Security-Policy-Report-Only")).toBe(contentSecurityPolicy(PROD));
  });

  it("enforces the full policy once the rollout is done", () => {
    const options = { ...PROD, enforceFullPolicy: true };
    expect(header(options, "Content-Security-Policy")).toBe(contentSecurityPolicy(options));
    expect(header(options, "Content-Security-Policy-Report-Only")).toBeUndefined();
  });

  it("sends the standard hardening headers", () => {
    expect(header(PROD, "X-Content-Type-Options")).toBe("nosniff");
    expect(header(PROD, "X-Frame-Options")).toBe("DENY");
    expect(header(PROD, "Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(header(PROD, "Permissions-Policy")).toContain("camera=()");
    expect(header(PROD, "Permissions-Policy")).toContain("screen-wake-lock=(self)");
    expect(header(PROD, "Strict-Transport-Security")).toMatch(/^max-age=\d+/);
  });

  it("sends each header once", () => {
    const keys = securityHeaders(PROD).map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("serializePolicy", () => {
  it("joins directives with semicolons and sources with spaces", () => {
    expect(serializePolicy({ "default-src": ["'self'"], "img-src": ["'self'", "data:"] })).toBe(
      "default-src 'self'; img-src 'self' data:",
    );
  });

  it("returns an empty string for no directives", () => {
    expect(serializePolicy({})).toBe("");
  });
});

describe("immutableAssetRules", () => {
  // The same regex Next.js writes to routes-manifest.json, which Vercel and `next start` use
  const matches = (pathname: string) =>
    immutableAssetRules().some((rule) =>
      new RegExp(buildCustomRoute("header", rule).regex).test(pathname),
    );

  it("never matches a page", () => {
    for (const page of ["/", "/garden", "/garden/", "/garden3d", "/mascot", "/garden/plant"]) {
      expect(matches(page), page).toBe(false);
    }
  });

  it("matches the models and pictures loaded with a content hash", () => {
    for (const file of [
      "/garden/koi-a@2x.png",
      "/garden3d/island.glb",
      "/garden3d/backdrop.webp",
      "/mascot/fox-1024.glb",
    ]) {
      expect(matches(file), file).toBe(true);
    }
  });

  it("leaves the 2D mascot picture to next/image", () => {
    expect(matches("/mascot/shiba.png")).toBe(false);
  });

  it("only applies to URLs that carry ?v", () => {
    for (const rule of immutableAssetRules()) {
      expect(rule.has).toEqual([{ type: "query", key: "v" }]);
    }
  });
});
