// // import { NextResponse } from "next/server";
// // import { connectDB } from "@/lib/mongodb";
// // import Application from "@/models/Application";
// // import User from "@/models/User"; // Optional: validate user

// // // GET: fetch applications (10 at a time)
// // export async function GET(req) {
// //   try {
// //     await connectDB();
// //     const { searchParams } = new URL(req.url);
// //     const page = parseInt(searchParams.get("page") || "1", 10);
// //     const limit = 10;

// //     const apps = await Application.find({})
// //       .sort({ appliedAt: -1 })
// //       .skip((page - 1) * limit)
// //       .limit(limit);

// //     return NextResponse.json({ success: true, apps });
// //   } catch (err) {
// //     return NextResponse.json(
// //       { success: false, error: err.message },
// //       { status: 500 }
// //     );
// //   }
// // }

// // // POST: add new application
// // export async function POST(req) {
// //   try {
// //     await connectDB();
// //     const body = await req.json();
// //     const { company, role, userId } = body;

// //     if (!company || !role) {
// //       return NextResponse.json(
// //         { success: false, error: "Company and Role required" },
// //         { status: 400 }
// //       );
// //     }

// //     const app = await Application.create({ company, role, userId });
// //     return NextResponse.json({ success: true, app });
// //   } catch (err) {
// //     return NextResponse.json(
// //       { success: false, error: err.message },
// //       { status: 500 }
// //     );
// //   }
// // }
// import { NextResponse } from "next/server";
// import { connectDB } from "@/lib/mongodb";
// import Application from "@/models/Application";
// import { verifyAccessToken } from "@/lib/jwt";

// export async function GET(req) {
//   try {
//     await connectDB();
//     const token = req.cookies.get("accessToken")?.value;
//     if (!token)
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

//     let decoded;
//     try {
//       decoded = verifyAccessToken(token);
//     } catch {
//       return NextResponse.json({ error: "Invalid token" }, { status: 401 });
//     }

//     // pagination
//     const { searchParams } = new URL(req.url);
//     const page = parseInt(searchParams.get("page") || "1", 10);
//     const limit = 10;
//     const skip = (page - 1) * limit;

//     const applications = await Application.find({ userId: decoded.userId })
//       .sort({ appliedAt: -1 })
//       .skip(skip)
//       .limit(limit);

//     return NextResponse.json({ applications });
//   } catch (err) {
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }

// export async function POST(req) {
//   try {
//     await connectDB();
//     const token = req.cookies.get("accessToken")?.value;
//     if (!token)
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

//     let decoded;
//     try {
//       decoded = verifyAccessToken(token);
//     } catch {
//       return NextResponse.json({ error: "Invalid token" }, { status: 401 });
//     }

//     const body = await req.json();
//     if (!body.company || !body.role) {
//       return NextResponse.json(
//         { error: "Company and Role required" },
//         { status: 400 }
//       );
//     }

//     const application = await Application.create({
//       userId: decoded.userId,
//       company: body.company,
//       role: body.role,
//     });

//     return NextResponse.json({ application }, { status: 201 });
//   } catch (err) {
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Application from "@/models/Application";
import { verifyAuth } from "@/lib/auth";

// GET Applications (with optional filter + pagination)
export async function GET(req) {
  try {
    await connectDB();
    const user = await verifyAuth(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = 10;
    const status = searchParams.get("status");

    const query = { userId: user._id };
    if (status) query.status = status;

    const applications = await Application.find(query)
      .sort({ appliedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json({ applications });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST Add new application
export async function POST(req) {
  try {
    await connectDB();
    const user = await verifyAuth(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { company, role } = await req.json();
    if (!company || !role) {
      return NextResponse.json(
        { error: "Company and role are required" },
        { status: 400 }
      );
    }

    const application = await Application.create({
      company,
      role,
      userId: user._id,
      status: "ongoing",
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH Update status
export async function PATCH(req) {
  try {
    await connectDB();
    const user = await verifyAuth(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, status } = await req.json();
    if (!["ongoing", "accepted", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await Application.findOneAndUpdate(
      { _id: id, userId: user._id },
      { status },
      { new: true }
    );

    if (!updated)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ application: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
