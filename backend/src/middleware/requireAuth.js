import mongoose from "mongoose";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.userId;

    if (
      typeof userId !== "string" ||
      !mongoose.isObjectIdOrHexString(userId)
    ) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const user = await User.findById(userId)
      .select("_id name email createdAt updatedAt")
      .lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    next();
  } catch (error) {
    next(error);
  }
}