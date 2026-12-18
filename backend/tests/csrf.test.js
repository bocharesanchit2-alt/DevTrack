import { test } from "node:test";
import assert from "node:assert/strict";

import {
  generateCsrfToken,
  getCsrfToken,
  csrfProtection,
} from "../src/middleware/csrf.js";

import { env } from "../src/config/env.js";

function createRequest({
  method = "POST",
  session = {},
  headers = {},
} = {}) {
  return {
    method,
    session,
    get(name) {
      return headers[name.toLowerCase()];
    },
  };
}

function executeMiddleware(req) {
  const result = {
    status: 200,
    body: null,
    allowed: false,
  };

  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };

  csrfProtection(req, res, () => {
    result.allowed = true;
  });

  return result;
}

test("Generates a valid 256-bit CSRF token", () => {
  const req = createRequest();
  const token = generateCsrfToken(req);

  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal(req.session.csrfToken, token);
});

test("Reuses existing session token", () => {
  const req = createRequest();

  const first = getCsrfToken(req);
  const second = getCsrfToken(req);

  assert.equal(first, second);
});

test("Token rotation generates a new token", () => {
  const req = createRequest();

  const first = generateCsrfToken(req);
  const second = generateCsrfToken(req);

  assert.notEqual(first, second);
});

test("Safe HTTP methods are allowed", () => {
  for (const method of ["GET", "HEAD", "OPTIONS"]) {
    const req = createRequest({ method });

    assert.equal(executeMiddleware(req).allowed, true);
  }
});

test("Valid CSRF token is accepted", () => {
  const req = createRequest();
  const token = generateCsrfToken(req);

  req.get = (name) => ({
    origin: env.CLIENT_URL,
    "x-csrf-token": token,
  })[name];

  assert.equal(executeMiddleware(req).allowed, true);
});

test("Missing CSRF token is rejected", () => {
  const req = createRequest();

  generateCsrfToken(req);

  assert.equal(executeMiddleware(req).status, 403);
});

test("Incorrect CSRF token is rejected", () => {
  const req = createRequest();
  const token = generateCsrfToken(req);

  const wrongToken =
    (token[0] === "a" ? "b" : "a") + token.slice(1);

  req.get = (name) => ({
    "x-csrf-token": wrongToken,
  })[name];

  assert.equal(executeMiddleware(req).status, 403);
});

test("Malformed CSRF token is rejected", () => {
  const req = createRequest({
    headers: {
      "x-csrf-token": "invalid-token",
    },
  });

  generateCsrfToken(req);

  assert.equal(executeMiddleware(req).status, 403);
});

test("Untrusted origin is rejected", () => {
  const req = createRequest();
  const token = generateCsrfToken(req);

  req.get = (name) => ({
    origin: "https://untrusted.example",
    "x-csrf-token": token,
  })[name];

  assert.equal(executeMiddleware(req).status, 403);
});

test("Token without matching session is rejected", () => {
  const original = createRequest();
  const token = generateCsrfToken(original);

  const req = createRequest({
    headers: {
      "x-csrf-token": token,
    },
  });

  assert.equal(executeMiddleware(req).status, 403);
});