import test from "node:test";
import assert from "node:assert/strict";

import User from "../src/models/User.js";
import { requireAuth } from "../src/middleware/requireAuth.js";

const validId = "507f1f77bcf86cd799439011";

function createContext(session) {
  const req = { session };

  const res = {
    statusCode: 200,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(body) {
      this.body = body;
      return this;
    },
  };

  const state = {
    nextCalled: false,
    error: null,
  };

  const next = (error) => {
    state.nextCalled = true;
    state.error = error;
  };

  return { req, res, state, next };
}

test("Rejects requests without a session", async () => {
  const { req, res, next, state } = createContext(undefined);

  await requireAuth(req, res, next);

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
  assert.equal(state.nextCalled, false);
});

test("Rejects anonymous sessions", async () => {
  const { req, res, next } = createContext({});

  await requireAuth(req, res, next);

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, "Authentication required");
});

test("Rejects invalid user IDs", async () => {
  const { req, res, next } = createContext({
    userId: "invalid-id",
  });

  await requireAuth(req, res, next);

  assert.equal(res.statusCode, 401);
});

test("Rejects non-string user IDs", async () => {
  const { req, res, next } = createContext({
    userId: 12345,
  });

  await requireAuth(req, res, next);

  assert.equal(res.statusCode, 401);
});

test("Rejects sessions belonging to deleted users", async (t) => {
  t.mock.method(User, "findById", () => ({
    select: () => ({
      lean: async () => null,
    }),
  }));

  const { req, res, next, state } = createContext({
    userId: validId,
  });

  await requireAuth(req, res, next);

  assert.equal(res.statusCode, 401);
  assert.equal(state.nextCalled, false);
});

test("Allows authenticated users", async (t) => {
  t.mock.method(User, "findById", () => ({
    select: () => ({
      lean: async () => ({
        _id: validId,
        name: "Test User",
        email: "test@example.com",
        passwordHash: "mock-password-hash",
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    }),
  }));

  const { req, res, next, state } = createContext({
    userId: validId,
  });

  await requireAuth(req, res, next);

  assert.equal(state.nextCalled, true);
  assert.equal(state.error, undefined);
  assert.equal(req.user.id, validId);
  assert.equal(req.user.email, "test@example.com");
  assert.equal("passwordHash" in req.user, false);
  assert.equal("password" in req.user, false);
  assert.equal(res.statusCode, 200);
});

test("Forwards database errors to error middleware", async (t) => {
  const databaseError = new Error("Database unavailable");

  t.mock.method(User, "findById", () => ({
    select: () => ({
      lean: async () => {
        throw databaseError;
      },
    }),
  }));

  const { req, res, next, state } = createContext({
    userId: validId,
  });

  await requireAuth(req, res, next);

  assert.equal(state.nextCalled, true);
  assert.equal(state.error, databaseError);
});