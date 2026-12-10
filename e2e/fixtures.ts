import { expect, test as base } from "@playwright/test";

// Specs import `test` and `expect` from here instead of "@playwright/test"
export * from "@playwright/test";

/**
 * Every spec runs with a Content Security Policy guard: each `securitypolicyviolation` the
 * browser fires in the test's context (Report-Only ones included) fails the test. So every
 * E2E flow — sign-up, translate, dictionary, garden, Pomodoro, battle over Realtime —
 * proves the policy in lib/security/headers.ts lets it work, and a new external source
 * (script, image host, API) cannot slip in unnoticed (docs/security.md §1).
 */
export const test = base.extend<{ cspGuard: undefined }>({
  cspGuard: [
    async ({ context }, use) => {
      const violations: string[] = [];
      await context.exposeFunction("__pipoReportCsp", (violation: string) => {
        violations.push(violation);
      });
      await context.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (event) => {
          const report = Reflect.get(window, "__pipoReportCsp");
          if (typeof report !== "function") return;
          const blocked = event.blockedURI || "inline";
          report(
            `${event.disposition} ${event.effectiveDirective} ← ${blocked} on ${location.pathname}`,
          );
        });
      });
      await use(undefined);
      expect(violations, "Content Security Policy violations").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
