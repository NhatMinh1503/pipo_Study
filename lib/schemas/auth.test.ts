import { describe, expect, it } from "vitest";

import { resetPasswordSchema, signInSchema, signUpSchema } from "./auth";

describe("signInSchema", () => {
  it("normalizes email casing and whitespace", () => {
    const result = signInSchema.parse({ email: "  Minh@Example.COM ", password: "x" });
    expect(result.email).toBe("minh@example.com");
  });

  it("returns the i18n key for an invalid email", () => {
    const result = signInSchema.safeParse({ email: "not-an-email", password: "x" });
    expect(result.error?.issues[0]?.message).toBe("validation.email");
  });
});

describe("signUpSchema", () => {
  const valid = { email: "a@b.co", password: "pass1234", confirmPassword: "pass1234" };

  it("accepts matching passwords of 8+ characters with letters and digits", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects passwords shorter than 8", () => {
    const result = signUpSchema.safeParse({
      ...valid,
      password: "pass123",
      confirmPassword: "pass123",
    });
    expect(result.error?.issues[0]?.message).toBe("validation.passwordMin");
  });

  it("rejects passwords longer than 72", () => {
    const long = "a".repeat(73);
    const result = signUpSchema.safeParse({ ...valid, password: long, confirmPassword: long });
    expect(result.error?.issues[0]?.message).toBe("validation.passwordMax");
  });

  it("requires at least one letter and one digit, like production Auth", () => {
    for (const password of ["12345678", "password", "パスワード1234"]) {
      const result = signUpSchema.safeParse({ ...valid, password, confirmPassword: password });
      expect(result.error?.issues[0]?.message, password).toBe("validation.passwordLettersDigits");
    }
  });

  it("counts only ASCII letters, as Supabase does", () => {
    const password = "ぱすわーど12";
    const result = signUpSchema.safeParse({ ...valid, password, confirmPassword: password });
    expect(result.success).toBe(false);
  });

  it("reports mismatch on confirmPassword", () => {
    const result = signUpSchema.safeParse({ ...valid, confirmPassword: "different" });
    expect(result.error?.issues[0]).toMatchObject({
      path: ["confirmPassword"],
      message: "validation.passwordMismatch",
    });
  });
});

describe("resetPasswordSchema", () => {
  it("applies the same strength rules as sign-up", () => {
    expect(
      resetPasswordSchema.safeParse({ password: "newpass99", confirmPassword: "newpass99" })
        .success,
    ).toBe(true);
    const result = resetPasswordSchema.safeParse({
      password: "onlyletters",
      confirmPassword: "onlyletters",
    });
    expect(result.error?.issues[0]?.message).toBe("validation.passwordLettersDigits");
  });
});
