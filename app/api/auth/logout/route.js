import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
  try {
    await connectDB();
    const refreshToken = req.cookies.get("refreshToken")?.value;

    if (refreshToken) {
      await User.updateOne({ refreshToken }, { $unset: { refreshToken: 1 } });
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set("accessToken", "", { maxAge: 0, path: "/" });
    res.cookies.set("refreshToken", "", { maxAge: 0, path: "/" });

    return res;
  } catch (err) {
    console.error("❌ Logout error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
