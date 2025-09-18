// app/api/auth/refresh/route.js
import { NextResponse } from "next/server";
import {
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
} from "@/lib/jwt";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export const POST = async (req) => {
  try {
    await connectDB();

    const refreshToken = req.cookies.get("refreshToken")?.value;
    if (!refreshToken)
      return NextResponse.json({ error: "No refresh token" }, { status: 401 });

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      return NextResponse.json(
        { error: "Invalid refresh token" },
        { status: 401 }
      );
    }

    const user = await User.findById(payload.userId);
    if (!user || user.refreshToken !== refreshToken) {
      return NextResponse.json(
        { error: "User not found or token mismatch" },
        { status: 401 }
      );
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    user.refreshToken = newRefreshToken;
    await user.save();

    const res = NextResponse.json({
      user: { id: user._id, name: user.name, email: user.email },
    });

    res.cookies.set("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60,
      path: "/",
    });

    res.cookies.set("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return res;
  } catch (err) {
    console.error("❌ Refresh token error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
};
