"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Job = {
  id: string;
  title: string;
  organization: string | null;
  qualification: string | null;
  location: string | null;
  category: string | null;
  state: string | null;
  salary: string | null;
  vacancy_count: number | null;
  last_date: string | null;
  status: string | null;
  created_at: string;
};

const CATEGORIES = [
  "All",
  "Government Jobs",
  "Private Jobs",
  "10th Pass Jobs",
  "12th Pass Jobs",
  "Graduate Jobs",
  "Railway Jobs",
  "Banking Jobs",
  "Police / Defence",
  "Teaching Jobs",
  "Work From Home",
];

export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedState, setSelectedState] = useState("");

  useEffect(() => {
    async function fetchPublishedJobs() {
      setLoading(true);
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching jobs:", error);
      } else {
        setJobs((data || []) as Job[]);
      }
      setLoading(false);
    }

    fetchPublishedJobs();
  }, []);

  // Filter Logic
  const filteredJobs = jobs.filter((job) => {
    // 1. Search filter
    const matchesSearch =
      search.trim() === "" ||
      `
      ${job.title || ""} 
      ${job.organization || ""} 
      ${job.qualification || ""}
      ${job.location || ""}
    `
        .toLowerCase()
        .includes(search.toLowerCase());

    // 2. Category filter
    const matchesCategory =
      selectedCategory === "All" ||
      job.category?.toLowerCase() === selectedCategory.toLowerCase();

    // 3. State filter
    const matchesState =
      !selectedState.trim() ||
      job.state?.toLowerCase().includes(selectedState.toLowerCase()) ||
      job.location?.toLowerCase().includes(selectedState.toLowerCase());

    return matchesSearch && matchesCategory && matchesState;
  });

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      {/* Hero & Search Section */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-12 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Apni Dream Job Abhi Khojein 🚀
          </h1>
          <p className="mt-3 text-blue-100 text-base md:text-lg">
            Sarkari, Private, 10th/12th Pass aur Railway Recruitment ki latest updates.
          </p>

          {/* Search Inputs */}
          <div className="mt-8 bg-white p-3 rounded-2xl shadow-xl flex flex-col md:flex-row gap-3 text-slate-800">
            {/* Main Search Input */}
            <div className="flex-1 flex items-center bg-slate-100 px-4 py-3 rounded-xl">
              <span className="mr-2">🔎</span>
              <input
                type="text"
                placeholder="Job title, Organization ya Qualification..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-sm md:text-base"
              />
            </div>

            {/* State Filter Input */}
            <div className="w-full md:w-60 flex items-center bg-slate-100 px-4 py-3 rounded-xl">
              <span className="mr-2">📍</span>
              <input
                type="text"
                placeholder="State / Location (e.g. MP, Bihar)"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-sm md:text-base"
              />
            </div>

            {/* Reset Filters Button */}
            {(search || selectedCategory !== "All" || selectedState) && (
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                  setSelectedState("");
                }}
                className="bg-red-100 hover:bg-red-200 text-red-600 font-semibold px-4 py-3 rounded-xl text-sm transition"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Category Pills Slider */}
      <section className="max-w-6xl mx-auto px-4 mt-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-blue-600 text-white shadow-md scale-105"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Job Listings Section */}
      <section className="max-w-6xl mx-auto px-4 mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">
            Latest Recruitment Notifications
          </h2>
          <span className="text-sm text-slate-500 font-medium">
            {filteredJobs.length} Jobs Available
          </span>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-2xl border">
            <div className="animate-spin text-3xl mb-2">⏳</div>
            <p className="text-slate-500">Jobs load ho rahi hain...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border px-4">
            <p className="text-4xl mb-3">🔍</p>
            <h3 className="text-lg font-bold text-slate-700">Koi Job Nahi Mili</h3>
            <p className="text-slate-500 text-sm mt-1">
              Aapke search query ya selected category me filhal koi active job nahi hai.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setSelectedState("");
              }}
              className="mt-4 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-700"
            >
              Saare Filters Reset Karein
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Category & Location Badges */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {job.category && (
                      <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-md">
                        {job.category}
                      </span>
                    )}
                    {job.state && (
                      <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-md">
                        📍 {job.state}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-900 text-lg line-clamp-2 mb-2 hover:text-blue-600 transition">
                    <Link href={`/job/${job.id}`}>{job.title}</Link>
                  </h3>

                  {/* Organization */}
                  {job.organization && (
                    <p className="text-sm font-medium text-slate-600 mb-4">
                      🏢 {job.organization}
                    </p>
                  )}

                  {/* Quick Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 mb-4 bg-slate-50 p-3 rounded-xl">
                    <div>
                      <span className="block text-slate-400">Qualification</span>
                      <span className="font-semibold text-slate-700">
                        {job.qualification || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Vacancies</span>
                      <span className="font-semibold text-slate-700">
                        {job.vacancy_count ? `${job.vacancy_count} Posts` : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="border-t pt-3 mt-2 flex items-center justify-between">
                  <span className="text-xs text-red-500 font-medium">
                    ⏰ Last Date: {job.last_date || "N/A"}
                  </span>

                  <Link
                    href={`/job/${job.id}`}
                    className="bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                  >
                    Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}