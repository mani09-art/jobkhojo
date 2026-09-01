"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Job = {
  id: string;
  title: string | null;
  organization: string | null;
  qualification: string | null;
  location: string | null;
  category: string | null;
  state: string | null;
  salary: string | null;
  last_date: string | null;
  status: string | null;
  image_url: string | null;
  created_at: string | null;
};

const categories = [
  {
    icon: "🏛️",
    title: "Government Jobs",
    query: "Government",
    color: "bg-blue-50",
  },
  {
    icon: "🚆",
    title: "Railway Jobs",
    query: "Railway",
    color: "bg-orange-50",
  },
  {
    icon: "🏦",
    title: "Banking Jobs",
    query: "Banking",
    color: "bg-green-50",
  },
  {
    icon: "👮",
    title: "Police Jobs",
    query: "Police",
    color: "bg-purple-50",
  },
  {
    icon: "🪖",
    title: "Defence Jobs",
    query: "Defence",
    color: "bg-red-50",
  },
  {
    icon: "💻",
    title: "IT Jobs",
    query: "IT",
    color: "bg-cyan-50",
  },
  {
    icon: "👨‍🏫",
    title: "Teaching Jobs",
    query: "Teaching",
    color: "bg-yellow-50",
  },
  {
    icon: "🏭",
    title: "Private Jobs",
    query: "Private",
    color: "bg-pink-50",
  },
];

const qualifications = [
  "10th Pass",
  "12th Pass",
  "ITI",
  "Diploma",
  "Graduate",
  "Post Graduate",
];

const states = [
  "Madhya Pradesh",
  "Uttar Pradesh",
  "Rajasthan",
  "Maharashtra",
  "Gujarat",
  "Delhi",
  "Bihar",
  "Haryana",
  "Punjab",
  "Chhattisgarh",
  "Odisha",
  "All India",
];

function formatDate(date: string | null) {
  if (!date) return "Check notification";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Check notification";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJobs() {
      setLoading(true);

      const { data, error } = await supabase
        .from("jobs")
        .select(
          "id,title,organization,qualification,location,category,state,salary,last_date,status,image_url,created_at"
        )
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(12);

      if (error) {
        console.error("Supabase jobs error:", error);
        setJobs([]);
      } else {
        setJobs((data as Job[]) || []);
      }

      setLoading(false);
    }

    loadJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    const locationText = location.trim().toLowerCase();

    return jobs.filter((job) => {
      const jobText = [
        job.title,
        job.organization,
        job.category,
        job.qualification,
        job.state,
        job.location,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const jobLocation = [
        job.location,
        job.state,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const searchMatch =
        !searchText || jobText.includes(searchText);

      const locationMatch =
        !locationText || jobLocation.includes(locationText);

      return searchMatch && locationMatch;
    });
  }, [jobs, search, location]);

  function handleSearch() {
    const jobsSection = document.getElementById("latest-jobs");

    if (jobsSection) {
      jobsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-black text-white shadow">
              J
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-blue-700">
                JobKhojo
              </h1>

              <p className="text-[10px] font-medium text-slate-500">
                Find Your Next Opportunity
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <Link
              href="/"
              className="text-blue-600"
            >
              Home
            </Link>

            <Link
              href="/jobs"
              className="transition hover:text-blue-600"
            >
              Latest Jobs
            </Link>

            <Link
              href="/jobs?category=Government"
              className="transition hover:text-blue-600"
            >
              Government
            </Link>

            <Link
              href="/jobs?category=Private"
              className="transition hover:text-blue-600"
            >
              Private
            </Link>

            <Link
              href="/jobs"
              className="transition hover:text-blue-600"
            >
              Categories
            </Link>
          </nav>

          <Link
            href="/admin"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Admin
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">
              🚀 India's Job Search Platform
            </span>

            <h2 className="mt-6 text-4xl font-black leading-tight text-white md:text-6xl">
              India Ki Latest Jobs,
              <span className="block text-yellow-300">
                Ek Hi Jagah
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100 md:text-lg">
              Government aur private sector ki latest vacancies
              search karein aur apni dream job ke liye apply karein.
            </p>
          </div>

          {/* SEARCH */}
          <div className="mt-10 rounded-2xl bg-white p-3 shadow-2xl md:flex md:items-center">
            <div className="flex flex-1 items-center gap-3 px-3 py-3">
              <span className="text-xl">🔍</span>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                placeholder="Search job, company, exam..."
                className="w-full bg-transparent text-sm outline-none md:text-base"
              />
            </div>

            <div className="hidden h-10 w-px bg-slate-200 md:block" />

            <div className="flex flex-1 items-center gap-3 px-3 py-3">
              <span className="text-xl">📍</span>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                placeholder="Enter location"
                className="w-full bg-transparent text-sm outline-none md:text-base"
              />
            </div>

            <button
              type="button"
              onClick={handleSearch}
              className="w-full rounded-xl bg-blue-600 px-7 py-4 font-bold text-white transition hover:bg-blue-700 md:w-auto"
            >
              🔍 Search Jobs
            </button>
          </div>

          {/* POPULAR SEARCH */}
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-blue-100">
            <span className="font-semibold">
              Popular:
            </span>

            {["Railway", "SSC", "Banking", "Police", "Teaching"].map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSearch(item)}
                  className="rounded-full bg-white/10 px-3 py-1 transition hover:bg-white/20"
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Explore
            </p>

            <h2 className="mt-1 text-3xl font-black">
              Find Jobs By Category
            </h2>
          </div>

          <Link
            href="/jobs"
            className="hidden text-sm font-bold text-blue-600 md:block"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.title}
              href={`/jobs?category=${encodeURIComponent(category.query)}`}
              className={`${category.color} group rounded-2xl border border-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
            >
              <div className="text-3xl">
                {category.icon}
              </div>

              <h3 className="mt-4 text-sm font-bold transition group-hover:text-blue-600">
                {category.title}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Explore vacancies →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* LATEST JOBS */}
      <section
        id="latest-jobs"
        className="scroll-mt-24 bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
                Recently Added
              </p>

              <h2 className="mt-1 text-3xl font-black">
                Latest Job Vacancies
              </h2>

              {(search || location) && (
                <p className="mt-2 text-sm text-slate-500">
                  Search results for{" "}
                  <span className="font-semibold text-slate-700">
                    {search || "all jobs"}
                  </span>
                  {location && (
                    <>
                      {" "}
                      in{" "}
                      <span className="font-semibold text-slate-700">
                        {location}
                      </span>
                    </>
                  )}
                </p>
              )}
            </div>

            <Link
              href="/jobs"
              className="text-sm font-bold text-blue-600"
            >
              View All →
            </Link>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border bg-white p-5"
                >
                  <div className="h-12 w-12 rounded-xl bg-slate-200" />

                  <div className="mt-5 h-5 w-4/5 rounded bg-slate-200" />

                  <div className="mt-3 h-4 w-1/2 rounded bg-slate-200" />

                  <div className="mt-6 space-y-3">
                    <div className="h-4 rounded bg-slate-100" />
                    <div className="h-4 rounded bg-slate-100" />
                    <div className="h-4 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-2xl border bg-slate-50 p-10 text-center">
              <div className="text-4xl">
                🔎
              </div>

              <h3 className="mt-3 font-bold">
                No jobs found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try another keyword or location.
              </p>

              {(search || location) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setLocation("");
                  }}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="group rounded-2xl border bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-20 w-20 overflow-hidden rounded-xl border bg-slate-50">
                      {job.image_url ? (
                        <img
                          src={job.image_url}
                          alt={job.title || "Job vacancy"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl">
                          💼
                        </div>
                      )}
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold text-green-700">
                      NEW
                    </span>
                  </div>

                  <h3 className="mt-5 line-clamp-2 text-lg font-extrabold group-hover:text-blue-600">
                    {job.title || "Job Vacancy"}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    {job.organization || "Organization not specified"}
                  </p>

                  <div className="mt-5 space-y-2 text-sm text-slate-600">
                    <div>
                      🎓{" "}
                      {job.qualification ||
                        "Qualification not specified"}
                    </div>

                    <div>
                      📍{" "}
                      {job.location ||
                        job.state ||
                        "India"}
                    </div>

                    <div>
                      💰{" "}
                      {job.salary ||
                        "Salary as per notification"}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t pt-4">
                    <span className="text-xs font-semibold text-red-600">
                      Last Date:{" "}
                      {formatDate(job.last_date)}
                    </span>

                    <span className="text-sm font-bold text-blue-600">
                      Details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* QUALIFICATION */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 p-8 md:p-12">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-blue-200">
              Search Smart
            </p>

            <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">
              Apni Qualification Ke Hisab Se Job Dhundo
            </h2>

            <p className="mt-3 text-blue-100">
              10th se lekar Graduate aur Diploma tak —
              apne qualification ke according vacancies dekhein.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {qualifications.map((qualification) => (
              <Link
                key={qualification}
                href={`/jobs?qualification=${encodeURIComponent(
                  qualification
                )}`}
                className="rounded-xl bg-white/10 px-4 py-4 text-center text-sm font-bold text-white backdrop-blur transition hover:bg-white hover:text-blue-700"
              >
                {qualification}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STATES */}
      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Location Based
            </p>

            <h2 className="mt-2 text-3xl font-black">
              Jobs By State
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Apne state mein latest vacancies find karein.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {states.map((state) => (
              <Link
                key={state}
                href={`/jobs?state=${encodeURIComponent(state)}`}
                className="rounded-xl border bg-white p-4 text-center text-sm font-semibold transition hover:border-blue-400 hover:text-blue-600 hover:shadow-md"
              >
                📍 {state}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-5">
          <div className="rounded-3xl border bg-blue-50 p-8 text-center md:p-12">
            <div className="text-5xl">
              🚀
            </div>

            <h2 className="mt-4 text-3xl font-black">
              Apni Dream Job Aaj Hi Khojo
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              JobKhojo par latest government aur private
              vacancies check karein.
            </p>

            <Link
              href="/jobs"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-7 py-3 font-bold text-white transition hover:bg-blue-700"
            >
              Explore All Jobs →
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-4">
          <div>
            <h2 className="text-2xl font-black text-white">
              JobKhojo
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              India's latest Government & Private Jobs
              ek hi platform par.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white">
              Jobs
            </h3>

            <div className="mt-4 space-y-2 text-sm">
              <Link
                href="/jobs"
                className="block hover:text-white"
              >
                Latest Jobs
              </Link>

              <Link
                href="/jobs?category=Government"
                className="block hover:text-white"
              >
                Government Jobs
              </Link>

              <Link
                href="/jobs?category=Private"
                className="block hover:text-white"
              >
                Private Jobs
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">
              Popular
            </h3>

            <div className="mt-4 space-y-2 text-sm text-slate-400">
              <Link
                href="/jobs?category=Railway"
                className="block hover:text-white"
              >
                Railway Jobs
              </Link>

              <Link
                href="/jobs?category=Banking"
                className="block hover:text-white"
              >
                Banking Jobs
              </Link>

              <Link
                href="/jobs?category=Police"
                className="block hover:text-white"
              >
                Police Jobs
              </Link>

              <Link
                href="/jobs?category=Teaching"
                className="block hover:text-white"
              >
                Teaching Jobs
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white">
              JobKhojo
            </h3>

            <div className="mt-4 space-y-2 text-sm text-slate-400">
              <Link
                href="/about"
                className="block hover:text-white"
              >
                About Us
              </Link>

              <Link
                href="/contact"
                className="block hover:text-white"
              >
                Contact
              </Link>

              <Link
                href="/privacy"
                className="block hover:text-white"
              >
                Privacy Policy
              </Link>

              <Link
                href="/disclaimer"
                className="block hover:text-white"
              >
                Disclaimer
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} JobKhojo. All Rights Reserved.
        </div>
      </footer>
    </main>
  );
}