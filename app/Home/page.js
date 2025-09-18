"use client";

import Link from "next/link";
import { useState } from "react";

export default function Home() {
  const [resume, setResume] = useState(null);
  const [years, setYears] = useState("");
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resume || !years) {
      setError("Please upload a resume and enter your years of experience.");
      return;
    }

    setError("");
    setLoading(true);
    setReview(null);

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("years", years);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setReview(data.analysis);
      }
    } catch (err) {
      setError("Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      {/* Hero Section */}
      <header className="text-center mt-12 mb-12">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-4">
          🚀 Career Assistant
        </h1>
        <p className="text-lg text-gray-700 max-w-2xl mx-auto">
          Boost your career journey with AI-powered resume reviews and a simple
          job application tracker — all in one place.
        </p>
      </header>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* Resume Reviewer */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            ✨ Resume Reviewer
          </h2>
          <p className="text-gray-700 mb-6">
            Upload your resume and get instant AI-powered feedback with ratings,
            strengths, improvements, and salary insights.
          </p>

          {/* Upload Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-800 font-semibold mb-2">
                Upload Resume{" "}
                <span className="text-sm text-gray-500">(PDF only)</span>
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="w-full border border-gray-300 rounded-lg p-3 
                  text-gray-900 placeholder-gray-500
                  focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-800 font-semibold mb-2">
                Years of Experience
              </label>
              <input
                type="number"
                min="0"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 
                  text-gray-900 placeholder-gray-500
                  focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="e.g., 3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-blue-600 text-white py-3 rounded-lg font-semibold text-lg shadow-md transition hover:bg-blue-700 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Analyzing..." : "Analyze Resume"}
            </button>

            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </form>
        </div>

        {/* Job Application Tracker */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              📌 Job Application Tracker
            </h2>
            <p className="text-gray-700 mb-6">
              Keep track of all your job applications in one place. Add company
              names, roles, and monitor your progress effortlessly.
            </p>
          </div>
          <Link href="/applications">
            <button className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold text-lg shadow-md transition hover:bg-purple-700">
              Go to Tracker →
            </button>
          </Link>
        </div>
      </div>

      {/* Review Results Section */}
      {review && (
        <div className="bg-white mt-16 p-8 rounded-2xl shadow-lg w-full max-w-5xl mx-auto border border-gray-200">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            📊 Review Results
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-blue-50 rounded-xl text-center">
              <p className="text-lg font-semibold text-gray-800">⭐ Rating</p>
              <p className="text-2xl font-bold text-blue-700">
                {review.stars} / 10
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl text-center">
              <p className="text-lg font-semibold text-gray-800">
                💰 Expected Salary
              </p>
              <p className="text-2xl font-bold text-green-700">
                {typeof review.expectedSalary === "object"
                  ? `${review.expectedSalary.min} - ${review.expectedSalary.max}`
                  : review.expectedSalary}
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl text-center">
              <p className="text-lg font-semibold text-gray-800">
                📈 Percentile
              </p>
              <p className="text-2xl font-bold text-purple-700">
                {review.percentile}%
              </p>
            </div>
          </div>

          <div className="mt-8">
            <p className="text-xl font-semibold text-gray-900 mb-2">
              💪 Strong Points
            </p>
            <ul className="list-disc pl-6 text-gray-800 space-y-1">
              {review.strongPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <p className="text-xl font-semibold text-gray-900 mb-2">
              🔧 Areas of Improvement
            </p>
            <ul className="list-disc pl-6 text-gray-800 space-y-1">
              {review.improvements.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <p className="text-xl font-semibold text-gray-900 mb-2">
              🏢 Suitable Companies
            </p>
            <div className="flex flex-wrap gap-2">
              {review.companies.map((company, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-gray-200 rounded-full text-sm font-medium text-gray-800"
                >
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
