/**
 * E2E runs set NEXT_PUBLIC_MASCOT=off so the corner companion and the rigged walker in the
 * garden stay out of the tests: the corner one sits over bottom-right buttons, and with the
 * software WebGL of CI runners the garden is already near the limit of what one main thread
 * can draw.
 */
export const MASCOT_OFF = process.env.NEXT_PUBLIC_MASCOT === "off";
