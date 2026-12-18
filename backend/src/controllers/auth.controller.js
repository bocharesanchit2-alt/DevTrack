
import {
  getCsrfToken,
  generateCsrfToken
} from "../middleware/csrf.js";

import {
  registerUser,
  loginUser
} from "../services/auth.service.js";

import {
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "../config/session.js";

// Generate or retrieve CSRF token
export function getCsrf(req, res, next) {
  try {
    const csrfToken = getCsrfToken(req);

    res.set("Cache-Control", "no-store");

    req.session.save(error => {
      if (error) return next(error);

      return res.status(200).json({
        success: true,
        csrfToken
      });
    });
  } catch (error) {
    next(error);
  }
}

// Register a new user
export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);

    res.set("Cache-Control", "no-store");

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user
    });
  } catch (error) {
    if (error.status === 409) {
      return res.status(409).json({
        success: false,
        message: "Unable to register with this email"
      });
    }

    next(error);
  }
}

// Login an existing user
export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body);

    // Prevent session fixation attacks
    await new Promise((resolve, reject) => {
      req.session.regenerate(error => {
        if (error) return reject(error);
        resolve();
      });
    });

    // Store only the authenticated user ID
    req.session.userId = user.id;

    // Rotate CSRF token after authentication
    const csrfToken = generateCsrfToken(req);

    // Persist session before returning success
    await new Promise((resolve, reject) => {
      req.session.save(error => {
        if (error) return reject(error);
        resolve();
      });
    });

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user,
      csrfToken
    });
  } catch (error) {
    if (error.status === 401) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    next(error);
  }
}
export function getMe(req, res) {
  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    user: req.user,
  });
}
export async function logout(req, res, next) {
  try {
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          return reject(error);
        }

        resolve();
      });
    });

    res.clearCookie(
      SESSION_COOKIE_NAME,
      sessionCookieOptions
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
}