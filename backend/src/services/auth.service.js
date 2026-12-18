
import bcrypt from "bcrypt";
import User from "../models/User.js";

const BCRYPT_ROUNDS = 12;

// Used to reduce timing differences for unknown email addresses.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  "devtrack-dummy-password",
  BCRYPT_ROUNDS
);

function createAuthError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// Register a new user
export async function registerUser({
  name,
  email,
  password
}) {
  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw createAuthError(
      409,
      "Unable to register with this email"
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    BCRYPT_ROUNDS
  );

  try {
    const user = await User.create({
      name,
      email,
      passwordHash
    });

    return toPublicUser(user);
  } catch (error) {
    if (error.code === 11000) {
      throw createAuthError(
        409,
        "Unable to register with this email"
      );
    }

    throw error;
  }
}

// Authenticate an existing user
export async function loginUser({
  email,
  password
}) {
  const user = await User.findOne({ email })
    .select("+passwordHash");

  const passwordHash =
    user?.passwordHash || DUMMY_PASSWORD_HASH;

  const passwordMatches = await bcrypt.compare(
    password,
    passwordHash
  );

  if (!user || !passwordMatches) {
    throw createAuthError(
      401,
      "Invalid email or password"
    );
  }

  return toPublicUser(user);
}
