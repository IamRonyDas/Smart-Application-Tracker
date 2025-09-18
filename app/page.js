// "use client";
// import { useRouter } from "next/navigation";

// export default function WelcomePage() {
//   const router = useRouter();

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200">
//       <div className="text-center p-6">
//         <h1 className="text-5xl font-bold text-gray-800 mb-4">
//           Welcome to MyApp
//         </h1>
//         <p className="text-gray-600 mb-8 text-lg">
//           A simple and powerful app to get you started. Please log in or sign up
//           to continue.
//         </p>
//         <div className="flex flex-col sm:flex-row gap-4 justify-center">
//           <button
//             onClick={() => router.push("/login")}
//             className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition duration-200"
//           >
//             Login
//           </button>
//           <button
//             onClick={() => router.push("/signup")}
//             className="px-6 py-3 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700 transition duration-200"
//           >
//             Sign Up
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function WelcomePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          credentials: "include", // send cookies
        });

        if (res.ok) {
          router.push("/Home"); // logged in → go to home
        } else {
          setChecking(false); // not logged in → show welcome
        }
      } catch (err) {
        console.error("Session check failed:", err);
        setChecking(false);
      }
    };

    checkLogin();
  }, [router]);

  // Loading screen while checking session
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 via-white to-blue-200">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not logged in → show welcome page
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200">
      <div className="text-center p-6">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Welcome to MyApp
        </h1>
        <p className="text-gray-600 mb-8 text-lg">
          A simple and powerful app to get you started. Please log in or sign up
          to continue.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => router.push("/login")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700"
          >
            Login
          </button>
          <button
            onClick={() => router.push("/signup")}
            className="px-6 py-3 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
