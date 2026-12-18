import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import "dotenv/config";
import mongoose from "mongoose";
import User from "../src/models/User.js";

import {
  connectDB,
  disconnectDB,
} from "../src/config/db.js";

const base = "http://localhost:5000/api/v1/auth";
const origin = "http://localhost:5173";

test("Complete authentication API lifecycle", async () => {
  const email = `integration.${randomUUID()}@example.com`;
  const password = "IntegrationTest@123";

  let cookie;
  let csrfToken;
  let userId;

  function updateSession(response, body) {
    const newCookie = response.headers.get("set-cookie");

    if (newCookie) {
      cookie = newCookie.split(";")[0];
    }

    if (body.csrfToken) {
      csrfToken = body.csrfToken;
    }
  }

  async function request(path, method = "GET", data) {
    const headers = {
      Origin: origin,
    };

    if (cookie) {
      headers.Cookie = cookie;
    }

    if (csrfToken) {
      headers["X-CSRF-Token"] = csrfToken;
    }

    if (data !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    return fetch(`${base}${path}`, {
      method,
      headers,
      body: data === undefined
        ? undefined
        : JSON.stringify(data),
      signal: AbortSignal.timeout(15000),
    });
  }

  try {
    await connectDB();

    // 1. Reject unauthenticated access
    const unauthorized = await request("/me");
    assert.equal(unauthorized.status, 401);

    // 2. Initialize CSRF session
    const initial = await request("/csrf");
    assert.equal(initial.status, 200);

    const initialBody = await initial.json();
    updateSession(initial, initialBody);

    assert.match(csrfToken, /^[a-f0-9]{64}$/);
    assert.ok(cookie);

    // 3. Register temporary user
    const registration = await request(
      "/register",
      "POST",
      {
        name: "Integration Test User",
        email,
        password,
      }
    );

    assert.equal(registration.status, 201);

    const registrationBody = await registration.json();

    userId = registrationBody.user.id;

    assert.equal(registrationBody.success, true);
    assert.equal(registrationBody.user.email, email);
    assert.equal(
      "passwordHash" in registrationBody.user,
      false
    );

    // 4. Reject duplicate registration
    const duplicate = await request(
      "/register",
      "POST",
      {
        name: "Integration Test User",
        email,
        password,
      }
    );

    assert.equal(duplicate.status, 409);

    // 5. Reject incorrect credentials
    const invalidLogin = await request(
      "/login",
      "POST",
      {
        email,
        password: "IncorrectPassword",
      }
    );

    assert.equal(invalidLogin.status, 401);

    // 6. Successful login
    const previousCookie = cookie;
    const previousToken = csrfToken;

    const login = await request(
      "/login",
      "POST",
      { email, password }
    );

    assert.equal(login.status, 200);

    const loginBody = await login.json();
    updateSession(login, loginBody);

    assert.equal(loginBody.success, true);
    assert.notEqual(cookie, previousCookie);
    assert.notEqual(csrfToken, previousToken);

    // 7. Retrieve authenticated user
    const profile = await request("/me");

    assert.equal(profile.status, 200);

    const profileBody = await profile.json();

    assert.equal(profileBody.user.id, userId);
    assert.equal(profileBody.user.email, email);
    assert.equal("passwordHash" in profileBody.user, false);

    // 8. Logout
    const authenticatedCookie = cookie;

    const logout = await request("/logout", "POST");

    assert.equal(logout.status, 200);

    const logoutBody = await logout.json();

    assert.equal(logoutBody.success, true);

    assert.ok(
      logout.headers.get("set-cookie")
        ?.startsWith("devtrack.sid=;")
    );

    // 9. Reject revoked session
    const revoked = await fetch(`${base}/me`, {
      headers: {
        Cookie: authenticatedCookie,
      },
      signal: AbortSignal.timeout(15000),
    });

    assert.equal(revoked.status, 401);

    console.log("Complete authentication lifecycle: PASSED");

  } finally {
    try {
      if (mongoose.connection.readyState === 1) {
        const user = await User.findOne({ email });

        if (user) {
          const sessions = mongoose.connection.db
            .collection("sessions");

          const cursor = sessions.find(
            {},
            { projection: { session: 1 } }
          );

          for await (const document of cursor) {
            const session =
              typeof document.session === "string"
                ? JSON.parse(document.session)
                : document.session;

            if (session?.userId === user._id.toString()) {
              await sessions.deleteOne({
                _id: document._id,
              });
            }
          }

          await User.deleteOne({
            _id: user._id,
            email,
          });

          console.log("Temporary test user cleaned up");
        }
      }
    } finally {
      await disconnectDB();
    }
  }
});