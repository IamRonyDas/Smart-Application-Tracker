// "use client";
// import { useEffect, useState } from "react";

// export default function ApplicationsPage() {
//   const [apps, setApps] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [company, setCompany] = useState("");
//   const [role, setRole] = useState("");
//   const [page, setPage] = useState(1);

//   const fetchApps = async (pg = 1) => {
//     setLoading(true);
//     try {
//       const res = await fetch(`/api/applications?page=${pg}`, {
//         credentials: "include",
//       });
//       const data = await res.json();
//       if (res.ok) {
//         if (pg === 1) setApps(data.applications);
//         else setApps((prev) => [...prev, ...data.applications]);
//       }
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchApps(1);
//   }, []);

//   const handleAdd = async () => {
//     if (!company || !role) return;
//     try {
//       const res = await fetch("/api/applications", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ company, role }),
//       });
//       const data = await res.json();
//       if (res.ok) {
//         setApps((prev) => [data.application, ...prev]);
//         setCompany("");
//         setRole("");
//       } else {
//         alert(data.error);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-8">
//       <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
//         <h1 className="text-4xl font-extrabold text-purple-700 mb-8 text-center">
//           🎯 Job Applications
//         </h1>

//         {/* Add New */}
//         <div className="flex flex-col md:flex-row gap-4 mb-8">
//           <input
//             type="text"
//             placeholder="Company"
//             value={company}
//             onChange={(e) => setCompany(e.target.value)}
//             className="flex-1 border  text-black border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-purple-400 focus:outline-none"
//           />
//           <input
//             type="text"
//             placeholder="Role"
//             value={role}
//             onChange={(e) => setRole(e.target.value)}
//             className="flex-1 border text-black border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-purple-400 focus:outline-none"
//           />
//           <button
//             onClick={handleAdd}
//             className="bg-purple-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-purple-700 transition"
//           >
//             ➕ Add
//           </button>
//         </div>

//         {/* List */}
//         <ul className="space-y-4">
//           {apps.map((app) => (
//             <li
//               key={app._id}
//               className="p-5 border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition bg-gradient-to-r from-purple-50 to-pink-50"
//             >
//               <p className="font-semibold text-gray-800 text-lg">
//                 {app.company} -{" "}
//                 <span className="text-purple-700">{app.role}</span>
//               </p>
//               <p className="text-sm text-gray-600 mt-1">
//                 📅 Applied on {new Date(app.appliedAt).toLocaleString()}
//               </p>
//             </li>
//           ))}
//         </ul>

//         {/* Load More */}
//         {apps.length >= 10 && (
//           <div className="text-center mt-8">
//             <button
//               disabled={loading}
//               onClick={() => {
//                 setPage(page + 1);
//                 fetchApps(page + 1);
//               }}
//               className="w-full bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold py-3 rounded-lg shadow transition"
//             >
//               {loading ? "Loading..." : "⬇️ Load More"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

"use client";
import { useEffect, useState } from "react";
import { Loader2, Briefcase, Building2, CalendarDays } from "lucide-react";

export default function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState(""); // all by default

  const fetchApps = async (pg = 1, flt = filter) => {
    setLoading(true);
    try {
      const url = `/api/applications?page=${pg}${flt ? `&status=${flt}` : ""}`;
      const res = await fetch(url, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        if (pg === 1) setApps(data.applications);
        else setApps((prev) => [...prev, ...data.applications]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps(1);
  }, [filter]);

  const handleAdd = async () => {
    if (!company || !role) return;
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ company, role }),
      });
      const data = await res.json();
      if (res.ok) {
        setApps((prev) => [data.application, ...prev]);
        setCompany("");
        setRole("");
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch("/api/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setApps((prev) =>
          prev.map((app) => (app._id === id ? data.application : app))
        );
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      ongoing: "bg-yellow-100 text-yellow-700 border-yellow-300",
      accepted: "bg-green-100 text-green-700 border-green-300",
      rejected: "bg-red-100 text-red-700 border-red-300",
    };
    const icons = {
      ongoing: "⏳",
      accepted: "✅",
      rejected: "❌",
    };
    return (
      <span
        className={`flex items-center gap-1 px-3 py-1 text-sm font-medium rounded-full border ${colors[status]}`}
      >
        {icons[status]} {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
        <h1 className="text-4xl font-extrabold text-purple-700 mb-8 text-center flex items-center justify-center gap-2">
          🎯 Job Applications
        </h1>

        {/* Filter */}
        <div className="mb-6 flex justify-center">
          <select
            value={filter}
            onChange={(e) => {
              setPage(1);
              setFilter(e.target.value);
            }}
            className="border border-gray-300 p-3 rounded-lg text-gray-700 focus:ring-2 focus:ring-purple-400"
          >
            <option value="">All</option>
            <option value="ongoing">Ongoing</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Add New */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="flex-1 border text-black border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-purple-400 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="flex-1 border text-black border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-purple-400 focus:outline-none"
          />
          <button
            onClick={handleAdd}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-purple-700 transition"
          >
            ➕ Add
          </button>
        </div>

        {/* Loader */}
        {loading && apps.length === 0 && (
          <div className="flex justify-center my-12">
            <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
          </div>
        )}

        {/* List */}
        <ul className="space-y-4">
          {apps.map((app) => (
            <li
              key={app._id}
              className="p-5 border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition bg-gradient-to-r from-purple-50 to-pink-50"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-800 text-lg flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-purple-600" />
                    {app.company} -{" "}
                    <span className="text-purple-700 flex items-center gap-1">
                      <Briefcase className="w-4 h-4" /> {app.role}
                    </span>
                  </p>
                  <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                    <CalendarDays className="w-4 h-4 text-gray-500" />
                    Applied on {new Date(app.appliedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {/* Status Badge */}
                  {getStatusBadge(app.status)}

                  {/* Status Dropdown */}
                  <select
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app._id, e.target.value)
                    }
                    className="min-w-[140px] border border-gray-300 rounded-lg p-2 text-sm font-medium 
             text-black bg-white shadow-sm focus:ring-2 focus:ring-purple-400 
             focus:border-purple-400 hover:border-purple-500 cursor-pointer transition"
                  >
                    <option value="ongoing">⏳ Ongoing</option>
                    <option value="accepted">✅ Accepted</option>
                    <option value="rejected">❌ Rejected</option>
                  </select>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Load More */}
        {apps.length >= 10 && (
          <div className="text-center mt-8">
            <button
              disabled={loading}
              onClick={() => {
                setPage(page + 1);
                fetchApps(page + 1);
              }}
              className="w-full bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold py-3 rounded-lg shadow transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Loading...
                </>
              ) : (
                "⬇️ Load More"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
