// // lib/auth.js
// export async function getAccessToken() {
//   let token = localStorage.getItem("accessToken");

//   if (!token) return null;

//   // Decode token to check expiry
//   const payload = JSON.parse(atob(token.split(".")[1]));
//   const isExpired = payload.exp * 1000 < Date.now();

//   if (!isExpired) {
//     return token; // still valid
//   }

//   // Request new access token from refresh API
//   const res = await fetch("/api/auth/refresh", {
//     method: "POST",
//     credentials: "include", // send HttpOnly cookie
//   });

//   if (!res.ok) {
//     localStorage.removeItem("accessToken");
//     return null;
//   }

//   const data = await res.json();
//   localStorage.setItem("accessToken", data.accessToken);
//   return data.accessToken;
// }

// lib/auth.js
import jwt from "jsonwebtoken";
import User from "@/models/User";

export const verifyAuth = async (req) => {
  try {
    const token = req.cookies.get("accessToken")?.value;
    if (!token) return null;

    // Verify JWT
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // Fetch full user from DB
    const user = await User.findById(decoded.userId).select("_id email name");
    if (!user) return null;

    return user;
  } catch (err) {
    console.error("verifyAuth error:", err.message);
    return null;
  }
};
