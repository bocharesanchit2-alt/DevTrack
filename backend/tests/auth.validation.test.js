import test from "node:test";
import assert from "node:assert/strict";

import {
  registerSchema,
  loginSchema,
} from "../src/validators/auth.schemas.js";

const validUser = {
  name: "DevTrack Test User",
  email: "test@example.com",
  password: "TestPassword@123",
};

test("Registration accepts valid user data", () => {
  const result = registerSchema.safeParse(validUser);
  assert.equal(result.success, true);
});

test("Registration normalizes name and email", () => {
  const result = registerSchema.parse({
    ...validUser,
    name: "  DevTrack Test User  ",
    email: "  TEST@EXAMPLE.COM  ",
  });

  assert.equal(result.name, "DevTrack Test User");
  assert.equal(result.email, "test@example.com");
});

test("Registration rejects invalid email", () => {
  const result = registerSchema.safeParse({
    ...validUser,
    email: "invalid-email",
  });

  assert.equal(result.success, false);
});

test("Registration rejects short password", () => {
  const result = registerSchema.safeParse({
    ...validUser,
    password: "123",
  });

  assert.equal(result.success, false);
});

test("Registration rejects passwords over 72 bytes", () => {
  const result = registerSchema.safeParse({
    ...validUser,
    password: "a".repeat(73),
  });

  assert.equal(result.success, false);
});

test("Registration enforces Unicode password byte limit", () => {
  const result = registerSchema.safeParse({
    ...validUser,
    password: "😀".repeat(19),
  });

  assert.equal(result.success, false);
});

test("Registration rejects missing name", () => {
  const result = registerSchema.safeParse({
    email: validUser.email,
    password: validUser.password,
  });

  assert.equal(result.success, false);
});

test("Registration rejects unexpected fields", () => {
  const result = registerSchema.safeParse({
    ...validUser,
    role: "admin",
  });

  assert.equal(result.success, false);
});

test("Login accepts valid credentials", () => {
  const result = loginSchema.safeParse({
    email: validUser.email,
    password: validUser.password,
  });

  assert.equal(result.success, true);
});

test("Login rejects empty password", () => {
  const result = loginSchema.safeParse({
    email: validUser.email,
    password: "",
  });

  assert.equal(result.success, false);
});

test("Login preserves password whitespace", () => {
  const result = loginSchema.parse({
    email: validUser.email,
    password: " TestPassword@123 ",
  });

  assert.equal(result.password, " TestPassword@123 ");
});